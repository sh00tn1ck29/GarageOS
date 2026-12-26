-- GarageOS runs on Supabase Postgres 15+. Only public is exposed to the Data API.
create schema garageos_private;
revoke all on schema garageos_private from public, anon, authenticated;
grant usage on schema garageos_private to authenticated, service_role;

create type public.workshop_role as enum ('owner', 'manager', 'mechanic', 'viewer');
create type public.employee_availability as enum ('available', 'busy', 'on_leave');
create type public.fuel_type as enum ('petrol', 'diesel', 'hybrid', 'electric', 'lpg');
create type public.transmission_type as enum ('manual', 'automatic');
create type public.work_order_status as enum (
  'draft', 'pending', 'scheduled', 'in_progress', 'awaiting_parts',
  'quality_check', 'completed', 'cancelled'
);
create type public.work_order_priority as enum ('normal', 'high', 'urgent');
create type public.order_item_type as enum ('service', 'part');
create type public.payment_method as enum ('cash', 'card', 'bank_transfer', 'other');

create domain garageos_private.phone_number as text check (
  value ~ '^\+?[0-9 ().-]{7,25}$' and
  length(regexp_replace(value, '[^0-9]', '', 'g')) between 7 and 15
);
create domain garageos_private.email_address as text check (
  length(value) <= 254 and value ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
);

create table public.workshops (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 120),
  address text not null check (length(btrim(address)) between 1 and 240),
  phone garageos_private.phone_number not null,
  email garageos_private.email_address not null,
  currency char(3) not null default 'PLN' check (currency ~ '^[A-Z]{3}$'),
  timezone text not null default 'Europe/Warsaw' check (btrim(timezone) <> ''),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.employees (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid not null references public.workshops(id),
  code text not null,
  first_name text not null check (length(btrim(first_name)) between 1 and 120),
  last_name text not null check (length(btrim(last_name)) between 1 and 120),
  specialization text not null check (length(btrim(specialization)) between 1 and 120),
  availability public.employee_availability not null default 'available',
  email garageos_private.email_address not null,
  phone garageos_private.phone_number not null,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workshop_id, id),
  unique (workshop_id, code)
);
create unique index employees_email_key on public.employees (workshop_id, lower(email));

-- A directory entry can exist without a login. Owners provision the other roles.
create table public.workshop_members (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid not null references public.workshops(id),
  user_id uuid not null references auth.users(id),
  employee_id uuid,
  role public.workshop_role not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (role <> 'mechanic' or employee_id is not null),
  unique (workshop_id, id),
  unique (user_id, workshop_id),
  unique (workshop_id, employee_id),
  foreign key (workshop_id, employee_id) references public.employees(workshop_id, id)
);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid not null references public.workshops(id),
  code text not null,
  first_name text not null check (length(btrim(first_name)) between 1 and 160),
  last_name text not null check (length(btrim(last_name)) between 1 and 160),
  phone garageos_private.phone_number not null,
  email garageos_private.email_address,
  city text,
  address text,
  notes text check (length(notes) <= 4000),
  registered_on date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workshop_id, id),
  unique (workshop_id, code)
);
create unique index customers_email_key on public.customers (workshop_id, lower(email))
  where email is not null;

create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid not null references public.workshops(id),
  owner_id uuid not null,
  make text not null check (length(btrim(make)) between 1 and 80),
  model text not null check (length(btrim(model)) between 1 and 80),
  registration text not null check (length(regexp_replace(registration, '[[:space:]-]', '', 'g')) between 1 and 80),
  vin varchar(17) not null check (vin ~ '^[A-HJ-NPR-Z0-9]{17}$'),
  year smallint not null check (year >= 1886),
  engine text not null check (length(btrim(engine)) between 1 and 80),
  fuel public.fuel_type not null,
  transmission public.transmission_type not null,
  mileage_km bigint not null check (mileage_km between 0 and 9999999999),
  notes text check (length(notes) <= 4000),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (workshop_id, owner_id) references public.customers(workshop_id, id) on delete restrict,
  unique (workshop_id, id, owner_id),
  unique (workshop_id, vin)
);
create unique index vehicles_registration_key on public.vehicles
  (workshop_id, upper(regexp_replace(registration, '[[:space:]-]', '', 'g')));
create index vehicles_owner_idx on public.vehicles (workshop_id, owner_id);

create table public.document_counters (
  workshop_id uuid not null references public.workshops(id),
  document_type text not null check (document_type in ('customer', 'employee', 'work_order')),
  last_number bigint not null check (last_number > 0),
  primary key (workshop_id, document_type)
);

create table public.work_orders (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid not null references public.workshops(id),
  order_number text not null,
  customer_id uuid not null,
  vehicle_id uuid not null,
  mechanic_id uuid,
  customer_name text not null,
  customer_phone garageos_private.phone_number not null,
  vehicle_name text not null,
  registration text not null,
  service text not null check (length(btrim(service)) between 1 and 160),
  description text not null check (length(btrim(description)) between 1 and 4000),
  status public.work_order_status not null default 'pending',
  priority public.work_order_priority not null default 'normal',
  start_date date not null check (isfinite(start_date)),
  deadline date check (isfinite(deadline) and deadline >= start_date),
  completed_on date,
  mileage_at_intake_km bigint check (mileage_at_intake_km between 0 and 9999999999),
  created_by uuid not null,
  version integer not null default 1 check (version > 0),
  idempotency_key uuid not null,
  request_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((status = 'completed') = (completed_on is not null)),
  unique (workshop_id, id),
  unique (workshop_id, order_number),
  unique (workshop_id, idempotency_key),
  foreign key (workshop_id, customer_id) references public.customers(workshop_id, id) on delete restrict,
  foreign key (workshop_id, vehicle_id, customer_id)
    references public.vehicles(workshop_id, id, owner_id) on delete restrict,
  foreign key (workshop_id, mechanic_id) references public.employees(workshop_id, id),
  foreign key (workshop_id, created_by) references public.workshop_members(workshop_id, id)
);
create index orders_status_idx on public.work_orders (workshop_id, status, start_date);
create index orders_mechanic_idx on public.work_orders (workshop_id, mechanic_id, status);
create index orders_customer_idx on public.work_orders (workshop_id, customer_id, start_date desc);
create index orders_vehicle_idx on public.work_orders (workshop_id, vehicle_id, customer_id, start_date desc);
create index orders_author_idx on public.work_orders (workshop_id, created_by);
create index orders_recent_idx on public.work_orders (workshop_id, created_at desc, id) where status <> 'draft';

create table public.work_order_items (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid not null,
  work_order_id uuid not null,
  kind public.order_item_type not null,
  name text not null check (length(btrim(name)) between 1 and 160),
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0 and unit_price <> 'NaN'::numeric),
  position integer not null check (position >= 0),
  created_at timestamptz not null default now(),
  unique (workshop_id, work_order_id, kind, position),
  foreign key (workshop_id, work_order_id) references public.work_orders(workshop_id, id)
);

create table public.work_order_notes (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid not null,
  work_order_id uuid not null,
  author_id uuid not null,
  body text not null check (length(btrim(body)) between 1 and 4000),
  created_at timestamptz not null default now(),
  foreign key (workshop_id, work_order_id) references public.work_orders(workshop_id, id),
  foreign key (workshop_id, author_id) references public.workshop_members(workshop_id, id)
);
create index order_notes_date_idx on public.work_order_notes (workshop_id, work_order_id, created_at);
create index order_notes_author_idx on public.work_order_notes (workshop_id, author_id);

create table public.work_order_status_history (
  id bigint generated always as identity primary key,
  workshop_id uuid not null,
  work_order_id uuid not null,
  previous_status public.work_order_status,
  new_status public.work_order_status not null,
  changed_by uuid not null,
  changed_at timestamptz not null default now(),
  foreign key (workshop_id, work_order_id) references public.work_orders(workshop_id, id),
  foreign key (workshop_id, changed_by) references public.workshop_members(workshop_id, id)
);
create index order_history_date_idx on public.work_order_status_history (workshop_id, work_order_id, changed_at, id);
create index order_history_actor_idx on public.work_order_status_history (workshop_id, changed_by);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid not null,
  work_order_id uuid not null,
  amount numeric(12,2) not null check (amount > 0 and amount <> 'NaN'::numeric),
  method public.payment_method not null,
  paid_at timestamptz not null default now(),
  received_by uuid not null,
  reference text,
  idempotency_key uuid not null,
  unique (workshop_id, idempotency_key),
  foreign key (workshop_id, work_order_id) references public.work_orders(workshop_id, id),
  foreign key (workshop_id, received_by) references public.workshop_members(workshop_id, id)
);
create index payments_date_idx on public.payments (workshop_id, paid_at);
create index payments_order_idx on public.payments (workshop_id, work_order_id);
create index payments_receiver_idx on public.payments (workshop_id, received_by);

-- The membership lookup must not recurse through the workshop_members policy.
create function garageos_private.member_id(p_workshop_id uuid)
returns uuid language sql stable security definer set search_path = '' as $$
  select m.id from public.workshop_members m
  where m.workshop_id = p_workshop_id and m.user_id = (select auth.uid()) and m.is_active
    and (m.role <> 'mechanic' or exists (
      select 1 from public.employees e where e.workshop_id = m.workshop_id
        and e.id = m.employee_id and e.archived_at is null
    ))
$$;

create function garageos_private.member_role(p_workshop_id uuid)
returns public.workshop_role language sql stable security definer set search_path = '' as $$
  select m.role from public.workshop_members m
  where m.workshop_id = p_workshop_id and m.id = garageos_private.member_id(p_workshop_id)
$$;

create function garageos_private.my_employee_id(p_workshop_id uuid)
returns uuid language sql stable security definer set search_path = '' as $$
  select m.employee_id from public.workshop_members m
  where m.workshop_id = p_workshop_id and m.id = garageos_private.member_id(p_workshop_id)
$$;

create function garageos_private.create_workshop(p_name text, p_address text, p_phone text, p_email text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_workshop uuid;
begin
  if v_user is null then
    raise exception 'Sign in to create a workshop' using errcode = '42501';
  end if;
  insert into public.workshops (name, address, phone, email)
  values (btrim(p_name), btrim(p_address), btrim(p_phone), lower(btrim(p_email)))
  returning id into v_workshop;
  insert into public.workshop_members (workshop_id, user_id, role)
  values (v_workshop, v_user, 'owner');
  return v_workshop;
end
$$;

create function public.create_workshop(p_name text, p_address text, p_phone text, p_email text)
returns uuid language sql security invoker set search_path = '' as $$
  select garageos_private.create_workshop(p_name, p_address, p_phone, p_email)
$$;

-- An upsert serializes numbering per workshop and document type, including retries.
create function garageos_private.next_document_number(p_workshop_id uuid, p_document_type text)
returns text language plpgsql set search_path = '' as $$
declare
  v_number text;
  v_prefix text := case p_document_type
    when 'customer' then 'CUS-'
    when 'employee' then 'EMP-'
    when 'work_order' then 'WO-'
  end;
begin
  insert into public.document_counters as c (workshop_id, document_type, last_number)
  values (p_workshop_id, p_document_type, case when p_document_type = 'work_order' then 1001 else 1 end)
  on conflict (workshop_id, document_type) do update set last_number = c.last_number + 1
  returning last_number::text into v_number;
  return v_prefix || lpad(v_number, greatest(3, length(v_number)), '0');
end
$$;

create function garageos_private.prepare_directory_entry()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if garageos_private.member_role(new.workshop_id) in ('owner', 'manager') then
    if tg_table_name = 'customers' then
      new.code := garageos_private.next_document_number(new.workshop_id, 'customer');
      select (now() at time zone w.timezone)::date into new.registered_on
      from public.workshops w where w.id = new.workshop_id;
    else
      new.code := garageos_private.next_document_number(new.workshop_id, 'employee');
    end if;
    return new;
  end if;
  raise exception 'Workshop management access required' using errcode = '42501';
end
$$;

create trigger customers_number before insert on public.customers
for each row execute function garageos_private.prepare_directory_entry();
create trigger employees_number before insert on public.employees
for each row execute function garageos_private.prepare_directory_entry();

create function garageos_private.validate_vehicle()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.registration := upper(btrim(new.registration));
  new.vin := upper(btrim(new.vin));
  if new.year > extract(year from now() at time zone 'UTC') + 1 then
    raise exception 'Vehicle year is out of range' using errcode = '23514';
  end if;
  return new;
end
$$;
create trigger validate_vehicle before insert or update on public.vehicles
for each row execute function garageos_private.validate_vehicle();

create function garageos_private.touch_record()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := statement_timestamp();
  return new;
end
$$;

create function garageos_private.set_completion_date()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status <> 'completed' then
    new.completed_on := null;
  elsif tg_op = 'INSERT' or old.status is distinct from new.status then
    select (now() at time zone w.timezone)::date into new.completed_on
    from public.workshops w where w.id = new.workshop_id;
  end if;
  return new;
end
$$;

create function garageos_private.log_order_status()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.work_order_status_history
      (workshop_id, work_order_id, previous_status, new_status, changed_by)
    values (new.workshop_id, new.id, old.status, new.status, garageos_private.member_id(new.workshop_id));
  end if;
  return new;
end
$$;

create trigger set_order_completion before insert or update of status on public.work_orders
for each row execute function garageos_private.set_completion_date();
create trigger track_order_status after insert or update of status on public.work_orders
for each row execute function garageos_private.log_order_status();

do $$
declare
  t text;
begin
  foreach t in array array['workshops', 'workshop_members', 'customers', 'vehicles', 'employees', 'work_orders'] loop
    execute format('create trigger touch_record before update on public.%I for each row execute function garageos_private.touch_record()', t);
  end loop;
end
$$;

-- Restrict the objects of this migration, leaving unrelated project grants intact.
revoke execute on all functions in schema garageos_private from public, anon, authenticated;
revoke execute on function public.create_workshop(text,text,text,text) from public, anon, authenticated;
grant execute on function public.create_workshop(text,text,text,text),
  garageos_private.create_workshop(text,text,text,text),
  garageos_private.member_id(uuid), garageos_private.member_role(uuid),
  garageos_private.my_employee_id(uuid) to authenticated, service_role;

do $$
declare
  t text;
begin
  foreach t in array array['workshops', 'workshop_members', 'document_counters', 'employees',
    'customers', 'vehicles', 'work_orders', 'work_order_items', 'work_order_notes',
    'work_order_status_history', 'payments'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on table public.%I from public, anon, authenticated', t);
    execute format('grant select on table public.%I to authenticated, service_role', t);
  end loop;
end
$$;
revoke all on sequence public.work_order_status_history_id_seq from public, anon, authenticated;

-- Only create_workshop can grant ownership. Tenant and user identifiers are immutable.
grant update (name, address, phone, email) on public.workshops to authenticated;
create policy workshop_read on public.workshops for select to authenticated
  using (garageos_private.member_id(id) is not null);
create policy workshop_edit on public.workshops for update to authenticated
  using (garageos_private.member_role(id) = 'owner')
  with check (garageos_private.member_role(id) = 'owner');

grant insert (workshop_id, user_id, employee_id, role),
      update (employee_id, role, is_active) on public.workshop_members to authenticated;
create policy memberships_read on public.workshop_members for select to authenticated
  using (id = garageos_private.member_id(workshop_id) or garageos_private.member_role(workshop_id) = 'owner');
create policy memberships_add on public.workshop_members for insert to authenticated
  with check (role <> 'owner' and garageos_private.member_role(workshop_id) = 'owner');
create policy memberships_edit on public.workshop_members for update to authenticated
  using (role <> 'owner' and garageos_private.member_role(workshop_id) = 'owner')
  with check (role <> 'owner' and garageos_private.member_role(workshop_id) = 'owner');
create policy counters_read on public.document_counters for select to authenticated
  using (garageos_private.member_role(workshop_id) = 'owner');

-- No direct order, history, item, note or payment writes. All go through atomic RPCs.
create policy orders_read on public.work_orders for select to authenticated
  using (garageos_private.member_role(workshop_id) in ('owner', 'manager', 'viewer')
         or mechanic_id = garageos_private.my_employee_id(workshop_id));
create policy payments_read on public.payments for select to authenticated
  using (garageos_private.member_role(workshop_id) in ('owner', 'manager', 'viewer'));

-- Each child inherits the visibility of its parent order.
create policy items_read on public.work_order_items for select to authenticated
  using (exists (select 1 from public.work_orders o where o.id = work_order_id));
create policy history_read on public.work_order_status_history for select to authenticated
  using (exists (select 1 from public.work_orders o where o.id = work_order_id));
create policy notes_read on public.work_order_notes for select to authenticated
  using (garageos_private.member_role(workshop_id) <> 'viewer'
         and exists (select 1 from public.work_orders o where o.id = work_order_id));

grant insert (workshop_id, first_name, last_name, phone, email, city, address, notes),
      update (first_name, last_name, phone, email, city, address, notes),
      delete on public.customers to authenticated;
grant insert (workshop_id, owner_id, make, model, registration, vin, year, engine, fuel, transmission, mileage_km, notes),
      update (make, model, registration, vin, year, engine, fuel, transmission, mileage_km, notes, archived_at),
      delete on public.vehicles to authenticated;
grant insert (workshop_id, first_name, last_name, specialization, availability, phone, email),
      update (first_name, last_name, specialization, availability, phone, email, archived_at)
      on public.employees to authenticated;

create policy employees_read on public.employees for select to authenticated
  using (garageos_private.member_role(workshop_id) in ('owner', 'manager', 'viewer')
         or id = garageos_private.my_employee_id(workshop_id));
create policy customers_read on public.customers for select to authenticated
  using (garageos_private.member_role(workshop_id) in ('owner', 'manager', 'viewer')
         or exists (select 1 from public.work_orders o where o.customer_id = customers.id));
create policy vehicles_read on public.vehicles for select to authenticated
  using (garageos_private.member_role(workshop_id) in ('owner', 'manager', 'viewer')
         or exists (select 1 from public.work_orders o where o.vehicle_id = vehicles.id));

do $$
declare
  t text;
  allowed constant text := $policy$garageos_private.member_role(workshop_id) in ('owner', 'manager')$policy$;
begin
  foreach t in array array['customers', 'vehicles', 'employees'] loop
    execute format('create policy directory_add on public.%I for insert to authenticated with check (%s)', t, allowed);
    execute format('create policy directory_edit on public.%I for update to authenticated using (%s) with check (%s)', t, allowed, allowed);
    if t <> 'employees' then
      execute format('create policy directory_delete on public.%I for delete to authenticated using (%s)', t, allowed);
    end if;
  end loop;
end
$$;
