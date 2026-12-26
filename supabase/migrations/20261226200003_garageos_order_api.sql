-- Authenticated callers can read orders through RLS. Only the checked
-- operations below can mutate an order, its lines, notes or payments.
create function garageos_private.order_actor(p_workshop_id uuid, p_allow_mechanic boolean)
returns public.workshop_members
language plpgsql security invoker set search_path = ''
as $$
declare
  actor public.workshop_members;
begin
  select m.* into actor
  from public.workshop_members m
  where m.workshop_id = p_workshop_id
    and m.id = garageos_private.member_id(p_workshop_id) and m.is_active
    and (m.role in ('owner', 'manager') or
         (p_allow_mechanic and m.role = 'mechanic' and m.employee_id is not null))
  for share;
  if not found then
    raise exception 'Workshop access denied' using errcode = '42501';
  end if;
  return actor;
end;
$$;

create function garageos_private.validate_order_input(
  p_workshop_id uuid, p_data jsonb, p_create boolean
) returns void
language plpgsql security invoker set search_path = ''
as $$
begin
  if jsonb_typeof(p_data) is distinct from 'object' or p_data = '{}'::jsonb
     or (p_create and p_data ->> 'status' = 'cancelled')
     or (p_create and not (p_data ?& array['customer_id','vehicle_id','service','description'])) then
    raise exception 'Invalid work order payload' using errcode = '22023';
  end if;

  if exists (
    select from jsonb_each(p_data) as field(k,v)
    where not case
      when k in ('service','description','priority','status','note')
        or (p_create and k in ('vehicle_id','customer_id'))
        then jsonb_typeof(v) = 'string' and btrim(v #>> '{}') <> ''
      when k = 'mechanic_id' then jsonb_typeof(v) in ('string','null')
      when k in ('start_date','deadline')
        then (k = 'deadline' and v = 'null'::jsonb)
          or (jsonb_typeof(v) = 'string' and (v #>> '{}') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$')
      when k = 'mileage_at_intake_km' then v = 'null'::jsonb or v::text ~ '^[0-9]+$'
      when k = 'items' then jsonb_typeof(v) = 'array'
      else false
    end
  ) then
    raise exception 'Unknown or invalid work order field' using errcode = '22023';
  end if;

  if p_data ->> 'mechanic_id' is not null then
    perform 1 from public.employees e
    where e.workshop_id = p_workshop_id and e.id = (p_data ->> 'mechanic_id')::uuid
      and e.archived_at is null for share;
    if not found then
      raise exception 'Invalid mechanic' using errcode = '22023';
    end if;
  end if;
end;
$$;

-- An omitted items field preserves existing lines. An empty array clears them.
create function garageos_private.write_order_children(
  p_workshop_id uuid, p_order_id uuid, p_actor_id uuid, p_data jsonb
) returns void
language plpgsql security invoker set search_path = ''
as $$
begin
  if p_data ? 'items' then
    if exists (
      select from jsonb_array_elements(p_data -> 'items') as lines(item)
      where jsonb_typeof(item) <> 'object'
         or item - array['kind','name','quantity','unit_price'] <> '{}'::jsonb
         or jsonb_typeof(item -> 'name') is distinct from 'string'
         or btrim(item ->> 'name') = ''
         or jsonb_typeof(item -> 'kind') is distinct from 'string'
         or item ->> 'kind' not in ('service','part')
         or jsonb_typeof(item -> 'quantity') is distinct from 'number'
         or (item ->> 'quantity') !~ '^[1-9][0-9]*$'
         or jsonb_typeof(item -> 'unit_price') is distinct from 'number'
         or (item ->> 'unit_price')::numeric not between 0 and 9999999999.99
         or (item ->> 'unit_price')::numeric <> round((item ->> 'unit_price')::numeric, 2)
    ) then
      raise exception 'Invalid work order item' using errcode = '22023';
    end if;
    delete from public.work_order_items
    where workshop_id = p_workshop_id and work_order_id = p_order_id;
    insert into public.work_order_items
      (workshop_id, work_order_id, kind, name, quantity, unit_price, position)
    select p_workshop_id, p_order_id, (item ->> 'kind')::public.order_item_type,
           btrim(item ->> 'name'), (item ->> 'quantity')::integer,
           (item ->> 'unit_price')::numeric, ordinal - 1
    from jsonb_array_elements(p_data -> 'items') with ordinality as lines(item, ordinal);
  end if;

  if p_data ? 'note' then
    insert into public.work_order_notes (workshop_id, work_order_id, author_id, body)
    values (p_workshop_id, p_order_id, p_actor_id, btrim(p_data ->> 'note'));
  end if;
end;
$$;

revoke execute on function
  garageos_private.order_actor(uuid, boolean),
  garageos_private.validate_order_input(uuid, jsonb, boolean),
  garageos_private.write_order_children(uuid, uuid, uuid, jsonb)
from public, anon, authenticated;

create function garageos_private.create_work_order(
  p_workshop_id uuid, p_data jsonb, p_idempotency_key uuid
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  actor public.workshop_members;
  order_id uuid;
  existing_hash text;
  payload_hash text;
begin
  actor := garageos_private.order_actor(p_workshop_id, false);
  if p_idempotency_key is null or p_data is null then
    raise exception 'Missing work order data or request key' using errcode = '22023';
  end if;
  -- Serialize retries before allocating a document number or adding children.
  perform pg_advisory_xact_lock(hashtextextended(p_workshop_id::text || p_idempotency_key::text, 0));
  payload_hash := encode(sha256(convert_to(p_data::text, 'UTF8')), 'hex');
  select o.id, o.request_hash into order_id, existing_hash
  from public.work_orders o
  where o.workshop_id = p_workshop_id and o.idempotency_key = p_idempotency_key;
  if found then
    if existing_hash is distinct from payload_hash then
      raise exception 'Request key already used for a different order' using errcode = '23505';
    end if;
    return order_id;
  end if;

  perform garageos_private.validate_order_input(p_workshop_id, p_data, true);
  insert into public.work_orders (
    workshop_id, order_number, customer_id, vehicle_id, mechanic_id,
    customer_name, customer_phone, vehicle_name, registration,
    service, description, status, priority, start_date, deadline,
    mileage_at_intake_km, created_by, idempotency_key, request_hash
  )
  select w.id, garageos_private.next_document_number(w.id, 'work_order'),
         c.id, v.id, (p_data ->> 'mechanic_id')::uuid,
         c.first_name || ' ' || c.last_name, c.phone, v.make || ' ' || v.model, v.registration,
         btrim(p_data ->> 'service'), btrim(p_data ->> 'description'),
         coalesce((p_data ->> 'status')::public.work_order_status, 'pending'),
         coalesce((p_data ->> 'priority')::public.work_order_priority, 'normal'),
         coalesce((p_data ->> 'start_date')::date, (now() at time zone w.timezone)::date),
         (p_data ->> 'deadline')::date, (p_data ->> 'mileage_at_intake_km')::bigint,
         actor.id, p_idempotency_key, payload_hash
  from public.workshops w
  join public.vehicles v on v.workshop_id = w.id
  join public.customers c on c.workshop_id = w.id and c.id = v.owner_id
  where w.id = p_workshop_id and v.archived_at is null
    and c.id = (p_data ->> 'customer_id')::uuid and v.id = (p_data ->> 'vehicle_id')::uuid
  for share of c, v
  returning id into order_id;
  if not found then
    raise exception 'Select an active vehicle belonging to this customer' using errcode = '22023';
  end if;
  perform garageos_private.write_order_children(p_workshop_id, order_id, actor.id, p_data);
  return order_id;
end;
$$;

create function garageos_private.update_work_order(
  p_workshop_id uuid, p_order_id uuid, p_version integer, p_changes jsonb
) returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  actor public.workshop_members;
  current_order public.work_orders;
  new_version integer;
begin
  actor := garageos_private.order_actor(p_workshop_id, true);
  select o.* into current_order from public.work_orders o
  where o.workshop_id = p_workshop_id and o.id = p_order_id
    and (actor.role <> 'mechanic' or o.mechanic_id = actor.employee_id)
  for update;
  if not found then
    raise exception 'Order unavailable' using errcode = '42501';
  end if;
  if p_version is distinct from current_order.version then
    raise exception 'Order has changed. Reload before saving.' using errcode = '40001';
  end if;
  perform garageos_private.validate_order_input(p_workshop_id, p_changes, false);
  if actor.role = 'mechanic' and (
    p_changes - array['status','items','note'] <> '{}'::jsonb
    or (p_changes ? 'status' and p_changes ->> 'status' not in ('in_progress','awaiting_parts','quality_check'))
    or (current_order.status in ('completed','cancelled','draft') and p_changes ?| array['status','items'])
  ) then
    raise exception 'Mechanic cannot make these changes' using errcode = '42501';
  end if;
  if (p_changes ? 'items' or p_changes ->> 'status' in ('cancelled','draft'))
    and exists (select from public.payments p
                where p.workshop_id = p_workshop_id and p.work_order_id = p_order_id) then
    raise exception 'Paid orders cannot change items or be cancelled or drafted' using errcode = '22023';
  end if;

  update public.work_orders o set
    service = coalesce(btrim(p_changes ->> 'service'), o.service),
    description = coalesce(btrim(p_changes ->> 'description'), o.description),
    status = coalesce((p_changes ->> 'status')::public.work_order_status, o.status),
    priority = coalesce((p_changes ->> 'priority')::public.work_order_priority, o.priority),
    start_date = coalesce((p_changes ->> 'start_date')::date, o.start_date),
    deadline = case when p_changes ? 'deadline' then (p_changes ->> 'deadline')::date else o.deadline end,
    mechanic_id = case when p_changes ? 'mechanic_id' then (p_changes ->> 'mechanic_id')::uuid else o.mechanic_id end,
    mileage_at_intake_km = case when p_changes ? 'mileage_at_intake_km'
      then (p_changes ->> 'mileage_at_intake_km')::bigint else o.mileage_at_intake_km end,
    version = o.version + 1
  where o.workshop_id = p_workshop_id and o.id = p_order_id
  returning o.version into new_version;
  perform garageos_private.write_order_children(p_workshop_id, p_order_id, actor.id, p_changes);
  return new_version;
end;
$$;

create function garageos_private.register_payment(
  p_workshop_id uuid, p_order_id uuid, p_amount numeric, p_method public.payment_method,
  p_idempotency_key uuid, p_reference text
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  actor public.workshop_members;
  existing public.payments;
  payment_id uuid;
  balance numeric;
  normalized_reference text := nullif(btrim(p_reference), '');
begin
  actor := garageos_private.order_actor(p_workshop_id, false);
  if p_idempotency_key is null or p_method is null or p_amount is null
    or p_amount not between 0.01 and 9999999999.99 or p_amount <> round(p_amount, 2) then
    raise exception 'Invalid payment details' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_workshop_id::text || p_idempotency_key::text, 1));
  select p.* into existing from public.payments p
  where p.workshop_id = p_workshop_id and p.idempotency_key = p_idempotency_key;
  if found then
    if (existing.work_order_id, existing.amount, existing.method, existing.reference)
       is distinct from (p_order_id, p_amount, p_method, normalized_reference) then
      raise exception 'Request key already used for a different payment' using errcode = '23505';
    end if;
    return existing.id;
  end if;

  -- Serialize different payment keys and edits on the same order before summing.
  perform 1 from public.work_orders o
  where o.workshop_id = p_workshop_id and o.id = p_order_id
    and o.status not in ('cancelled','draft')
  for update;
  if not found then
    raise exception 'Order unavailable for payment' using errcode = '22023';
  end if;
  select coalesce((select sum(i.quantity * i.unit_price) from public.work_order_items i
                   where i.workshop_id = p_workshop_id and i.work_order_id = p_order_id), 0)
       - coalesce((select sum(p.amount) from public.payments p
                   where p.workshop_id = p_workshop_id and p.work_order_id = p_order_id), 0)
  into balance;
  if p_amount > balance then
    raise exception 'Payment exceeds the outstanding balance' using errcode = '22023';
  end if;
  insert into public.payments
    (workshop_id, work_order_id, amount, method, received_by, reference, idempotency_key)
  values
    (p_workshop_id, p_order_id, p_amount, p_method, actor.id, normalized_reference, p_idempotency_key)
  returning id into payment_id;
  return payment_id;
end;
$$;

create function public.create_work_order(p_workshop_id uuid, p_data jsonb, p_idempotency_key uuid)
returns uuid language sql security invoker set search_path = ''
as $$ select garageos_private.create_work_order(p_workshop_id, p_data, p_idempotency_key) $$;

create function public.update_work_order(p_workshop_id uuid, p_order_id uuid, p_version integer, p_changes jsonb)
returns integer language sql security invoker set search_path = ''
as $$ select garageos_private.update_work_order(p_workshop_id, p_order_id, p_version, p_changes) $$;

create function public.register_payment(
  p_workshop_id uuid, p_order_id uuid, p_amount numeric, p_method public.payment_method,
  p_idempotency_key uuid, p_reference text default null
) returns uuid language sql security invoker set search_path = ''
as $$ select garageos_private.register_payment(p_workshop_id, p_order_id, p_amount, p_method, p_idempotency_key, p_reference) $$;

revoke execute on function
  garageos_private.create_work_order(uuid,jsonb,uuid),
  garageos_private.update_work_order(uuid,uuid,integer,jsonb),
  garageos_private.register_payment(uuid,uuid,numeric,public.payment_method,uuid,text),
  public.create_work_order(uuid,jsonb,uuid),
  public.update_work_order(uuid,uuid,integer,jsonb),
  public.register_payment(uuid,uuid,numeric,public.payment_method,uuid,text)
from public, anon, authenticated;

grant execute on function
  garageos_private.create_work_order(uuid,jsonb,uuid),
  garageos_private.update_work_order(uuid,uuid,integer,jsonb),
  garageos_private.register_payment(uuid,uuid,numeric,public.payment_method,uuid,text),
  public.create_work_order(uuid,jsonb,uuid),
  public.update_work_order(uuid,uuid,integer,jsonb),
  public.register_payment(uuid,uuid,numeric,public.payment_method,uuid,text)
to authenticated;
