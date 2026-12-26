-- Run as postgres against a disposable migrated Supabase database.
-- All users and business records are transaction-local fixtures.
begin;

do $fixtures$
declare
  owner_a uuid := gen_random_uuid();
  owner_b uuid := gen_random_uuid();
begin
  insert into auth.users (id) values (owner_a), (owner_b);
  perform set_config('garageos_test.owner_a', owner_a::text, true);
  perform set_config('garageos_test.owner_b', owner_b::text, true);
end;
$fixtures$;

set local role authenticated;

do $garageos$
declare
  owner_a text := current_setting('garageos_test.owner_a');
  owner_b text := current_setting('garageos_test.owner_b');
  shop_a uuid;
  shop_b uuid;
  customer_a uuid;
  vehicle_a uuid;
  mechanic_a uuid;
  job uuid;
  job_data jsonb;
  job_key uuid := gen_random_uuid();
  payment uuid;
  payment_key uuid := gen_random_uuid();
  today date := (now() at time zone 'Europe/Warsaw')::date;
  stats record;
  details jsonb;
begin
  perform set_config('request.jwt.claim.sub', owner_a, true);
  perform set_config('request.jwt.claims',
    json_build_object('sub', owner_a, 'role', 'authenticated')::text, true);

  shop_a := public.create_workshop('Shop A', 'Warsaw', '+48 000 100 001', 'shop-a@example.com');
  insert into public.customers (workshop_id, first_name, last_name, phone)
    values (shop_a, 'Anna', 'Nowak', '+48 000 100 002') returning id into customer_a;
  insert into public.vehicles (
    workshop_id, owner_id, make, model, registration, vin, year, engine, fuel, transmission, mileage_km
  ) values (
    shop_a, customer_a, 'Honda', 'Civic', 'WA 12345', '1HGCM82633A004352', 2018,
    '1.5', 'petrol', 'manual', 80000
  ) returning id into vehicle_a;
  insert into public.employees (
    workshop_id, first_name, last_name, specialization, availability, email, phone
  ) values (
    shop_a, 'Jan', 'Lis', 'Diagnostics', 'available', 'jan@example.com', '+48 000 100 003'
  ) returning id into mechanic_a;

  job_data := jsonb_build_object(
    'customer_id', customer_a, 'vehicle_id', vehicle_a, 'mechanic_id', mechanic_a,
    'service', 'Oil change', 'description', 'Replace oil and inspect engine',
    'start_date', today, 'status', 'pending', 'priority', 'normal', 'note', 'Call before pickup',
    'items', '[
      {"kind":"service","name":"Labor","quantity":1,"unit_price":120.25},
      {"kind":"part","name":"Oil","quantity":2,"unit_price":15.25}
    ]'::jsonb
  );
  job := public.create_work_order(shop_a, job_data, job_key);
  if public.create_work_order(shop_a, job_data, job_key) is distinct from job
     or (select count(*) from public.work_order_list where workshop_id = shop_a) <> 1 then
    raise exception 'Creating an order twice with one key must return the same order';
  end if;
  if not exists (
    select from public.work_order_totals where work_order_id = job
      and labor_cost = 120.25 and parts_cost = 30.50 and total_cost = 150.75
  ) then
    raise exception 'Incorrect item totals';
  end if;

  if public.update_work_order(shop_a, job, 1, '{"status":"in_progress"}') is distinct from 2 then
    raise exception 'Expected order version 2';
  end if;
  begin
    perform public.update_work_order(shop_a, job, 1, '{"status":"cancelled"}');
    raise exception 'Stale update succeeded';
  exception when serialization_failure then null;
  end;
  begin
    update public.work_orders set status = 'cancelled' where id = job;
    raise exception 'Direct updates must not bypass the order RPC';
  exception when insufficient_privilege then null;
  end;
  if public.update_work_order(shop_a, job, 2, '{"status":"completed"}') is distinct from 3 then
    raise exception 'Expected order version 3';
  end if;
  details := public.get_work_order_details(shop_a, job);
  if details->>'status' is distinct from 'completed'
     or jsonb_array_length(details->'services') is distinct from 1
     or jsonb_array_length(details->'parts') is distinct from 1
     or jsonb_array_length(details->'notes') is distinct from 1
     or jsonb_array_length(details->'timeline') is distinct from 3 then
    raise exception 'Unexpected order details or status history';
  end if;
  if exists (select from public.payments where work_order_id = job) then
    raise exception 'Completing an order must not create a payment';
  end if;

  payment := public.register_payment(shop_a, job, 50.25, 'cash', payment_key);
  if public.register_payment(shop_a, job, 50.25, 'cash', payment_key) is distinct from payment
     or not exists (
       select from public.work_order_payment_summary where work_order_id = job
         and paid_amount = 50.25 and balance_due = 100.50 and not is_paid and payment_date is null
     ) then
    raise exception 'Incorrect partial payment or duplicate retry';
  end if;
  begin
    perform public.register_payment(shop_a, job, 100.51, 'card', gen_random_uuid());
    raise exception 'Overpayment succeeded';
  exception when invalid_parameter_value then null;
  end;
  perform public.register_payment(shop_a, job, 100.50, 'card', gen_random_uuid());
  if not exists (
    select from public.work_order_payment_summary where work_order_id = job
      and paid_amount = 150.75 and balance_due = 0 and is_paid and payment_date = today
  ) then
    raise exception 'Incorrect final balance';
  end if;
  select * into strict stats from public.get_dashboard_statistics(shop_a, today, today);
  if stats.total_revenue is distinct from 150.75 or stats.completed_jobs is distinct from 1
     or stats.active_work_orders is distinct from 0 or stats.vehicles_in_service is distinct from 0
     or (select revenue from public.get_revenue_series(shop_a, today, today)) is distinct from 150.75 then
    raise exception 'Dashboard totals disagree with the order and payments';
  end if;

  perform set_config('request.jwt.claim.sub', owner_b, true);
  perform set_config('request.jwt.claims',
    json_build_object('sub', owner_b, 'role', 'authenticated')::text, true);
  shop_b := public.create_workshop('Shop B', 'Warsaw', '+48 000 200 001', 'shop-b@example.com');
  if not exists (select from public.workshops where id = shop_b)
     or exists (select from public.workshops where id = shop_a)
     or exists (select from public.customers where id = customer_a)
     or exists (select from public.work_order_list where id = job)
     or exists (select from public.payments where work_order_id = job)
     or public.get_work_order_details(shop_a, job) is not null then
    raise exception 'Workshop isolation failed';
  end if;
  begin
    insert into public.customers (workshop_id, first_name, last_name, phone)
      values (shop_a, 'Other', 'Owner', '+48 000 200 002');
    raise exception 'Cross-workshop customer insert succeeded';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.update_work_order(shop_a, job, 3, '{"note":"Other workshop"}');
    raise exception 'Cross-workshop order update succeeded';
  exception when insufficient_privilege then null;
  end;
end;
$garageos$;

set local role anon;
do $anonymous$
begin
  if has_table_privilege('public.customers', 'SELECT')
     or has_table_privilege('public.work_order_list', 'SELECT')
     or has_function_privilege('public.create_workshop(text,text,text,text)', 'EXECUTE') then
    raise exception 'Anonymous clients have access to GarageOS';
  end if;
end;
$anonymous$;

rollback;
