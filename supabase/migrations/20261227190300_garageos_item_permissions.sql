-- A mechanic can change lines on assigned active orders until a payment
-- locks the list. Keep payment rows, dates and amounts private.
create function garageos_private.can_edit_order_items(p_workshop_id uuid, p_order_id uuid)
returns boolean language sql stable security definer
set search_path = ''
as $$
  select exists (
    select from public.work_orders o
    where o.workshop_id = p_workshop_id and o.id = p_order_id
      and case garageos_private.member_role(o.workshop_id)
        when 'owner' then true
        when 'manager' then true
        when 'mechanic' then
          o.mechanic_id = garageos_private.my_employee_id(o.workshop_id)
          and o.status not in ('draft', 'cancelled', 'completed')
        else false
      end
      and not exists (
        select from public.payments p
        where p.workshop_id = o.workshop_id and p.work_order_id = o.id
      )
  );
$$;

revoke execute on function garageos_private.can_edit_order_items(uuid, uuid)
  from public, anon, service_role;
grant execute on function garageos_private.can_edit_order_items(uuid, uuid) to authenticated;

-- The details query remains an invoker function and retains its row policies.
create or replace function public.get_work_order_details(p_workshop_id uuid, p_order_id uuid)
returns jsonb
language sql stable security invoker
set search_path = ''
as $$
  select to_jsonb(o) || jsonb_build_object(
    'can_edit_items', garageos_private.can_edit_order_items(o.workshop_id, o.id),
    'services', coalesce(items.services, '[]'::jsonb),
    'parts', coalesce(items.parts, '[]'::jsonb),
    'timeline', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', h.id, 'status', h.new_status, 'changed_by', h.changed_by,
        'changed_at', h.changed_at, 'date', (h.changed_at at time zone w.timezone)::date
      ) order by h.changed_at, h.id)
      from public.work_order_status_history h
      where h.workshop_id = o.workshop_id and h.work_order_id = o.id
    ), '[]'::jsonb),
    'notes', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', n.id, 'text', n.body, 'author_id', n.author_id,
        'created_at', n.created_at, 'date', (n.created_at at time zone w.timezone)::date
      ) order by n.created_at, n.id)
      from public.work_order_notes n
      where n.workshop_id = o.workshop_id and n.work_order_id = o.id
    ), '[]'::jsonb)
  ) || case when p.work_order_id is null then '{}'::jsonb else jsonb_build_object(
    'paid_amount', p.paid_amount, 'balance_due', p.balance_due,
    'payment_date', p.payment_date, 'is_paid', p.is_paid
  ) end
  from public.work_order_list o
  join public.workshops w on w.id = o.workshop_id
  left join public.work_order_payment_summary p
    on p.workshop_id = o.workshop_id and p.work_order_id = o.id
  cross join lateral (
    select jsonb_agg(line.item order by i.position, i.id) filter (where i.kind = 'service') as services,
           jsonb_agg(line.item order by i.position, i.id) filter (where i.kind = 'part') as parts
    from public.work_order_items i
    cross join lateral (select jsonb_build_object(
      'id', i.id, 'name', i.name, 'quantity', i.quantity, 'unit_price', i.unit_price
    ) as item) line
    where i.workshop_id = o.workshop_id and i.work_order_id = o.id
  ) items
  where o.workshop_id = p_workshop_id and o.id = p_order_id
$$;
