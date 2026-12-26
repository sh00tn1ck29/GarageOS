-- Run only against an isolated database. Exercise role changes within one workshop.
begin;

do $setup$
declare
  user_id uuid;
  role_name text;
begin
  foreach role_name in array array['owner', 'manager', 'mechanic', 'viewer'] loop
    user_id := gen_random_uuid();
    insert into auth.users (id) values (user_id);
    perform set_config('garageos_test.' || role_name, user_id::text, true);
  end loop;
end
$setup$;

set local role authenticated;

create function pg_temp.as_member(role_name text)
returns void language plpgsql as $$
declare
  user_id text := current_setting('garageos_test.' || role_name);
begin
  perform set_config('request.jwt.claim.sub', user_id, true);
  perform set_config('request.jwt.claims', json_build_object('sub',user_id,'role','authenticated')::text, true);
end
$$;

do $roles$
declare
  shop uuid;
  tech uuid;
  client uuid;
  car uuid;
  job uuid;
  second_job uuid;
  payload jsonb;
  today date := (now() at time zone 'Europe/Warsaw')::date;
  rows_changed integer;
begin
  perform pg_temp.as_member('owner');
  shop := public.create_workshop('GarageOS Test', 'Warsaw', '+48 000 400 111', 'team@example.com');
  insert into public.employees (workshop_id, first_name, last_name, specialization, phone, email)
  values (shop, 'Test', 'Mechanic', 'Diagnostics', '+48 000 400 222', 'mech@example.com') returning id into tech;
  insert into public.workshop_members (workshop_id, user_id, role, employee_id) values
    (shop, current_setting('garageos_test.manager')::uuid, 'manager', null),
    (shop, current_setting('garageos_test.viewer')::uuid, 'viewer', null),
    (shop, current_setting('garageos_test.mechanic')::uuid, 'mechanic', tech);

  perform pg_temp.as_member('manager');
  update public.workshops set name = 'Unexpected owner rights' where id = shop;
  get diagnostics rows_changed = row_count;
  if rows_changed <> 0 then raise exception 'Manager edited workshop'; end if;

  insert into public.customers (workshop_id, first_name, last_name, phone)
  values (shop, 'Test', 'Customer', '+48 000 400 333') returning id into client;
  insert into public.vehicles (workshop_id, owner_id, make, model, registration, vin, year,
                               engine, fuel, transmission, mileage_km)
  values (shop, client, 'Honda', 'Civic', 'WA-0022', '1hgcm82633a004352', 2018,
          '1.5', 'petrol', 'manual', 15000) returning id into car;
  begin
    insert into public.vehicles (workshop_id, owner_id, make, model, registration, vin, year,
                                 engine, fuel, transmission, mileage_km)
    values (shop, client, 'Honda', 'Civic', 'wa 0022', '1HGCM82633A004353', 2018,
            '1.5', 'petrol', 'manual', 15000);
    raise exception 'Duplicate plate accepted';
  exception when unique_violation then null;
  end;

  payload := jsonb_build_object('customer_id',client,'vehicle_id',car,'service','Brakes',
    'description','Inspect brakes','status','in_progress',
    'items','[{"kind":"service","name":"Check","quantity":1,"unit_price":80}]'::jsonb);
  job := public.create_work_order(shop, payload || jsonb_build_object('mechanic_id',tech), gen_random_uuid());
  second_job := public.create_work_order(shop, payload, gen_random_uuid());
  perform public.register_payment(shop, job, 20, 'cash', gen_random_uuid());
  if (select vehicles_in_service from public.get_dashboard_statistics(shop,today,today)) is distinct from 1
     or (select active_count from public.customer_summary where id = client) is distinct from 2
     or (select active_count from public.employee_summary where id = tech) is distinct from 1
     or (select status from public.vehicle_summary where id = car) is distinct from 'in_service' then
    raise exception 'Two repairs of one car produced incorrect counters';
  end if;
  begin
    delete from public.vehicles where id = car;
    raise exception 'Vehicle with work orders deleted';
  exception when foreign_key_violation then null;
  end;
  begin
    perform public.update_work_order(shop,job,1,'{"items":[]}');
    raise exception 'Paid order lost its items';
  exception when invalid_parameter_value then null;
  end;

  perform pg_temp.as_member('mechanic');
  if (select count(*) from public.work_order_list where workshop_id = shop) <> 1
     or public.get_work_order_details(shop,second_job) is not null
     or public.get_work_order_details(shop,job) ? 'paid_amount'
     or exists (select from public.payments)
     or exists (select from public.work_order_payment_summary)
     or exists (select from public.get_revenue_series(shop,today,today)) then
    raise exception 'Mechanic can see unassigned orders or payment data';
  end if;
  perform public.update_work_order(shop,job,1,'{"status":"quality_check","note":"Inspected"}');
  begin
    perform public.update_work_order(shop,second_job,1,'{"note":"Not assigned"}');
    raise exception 'Mechanic edited another order';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.register_payment(shop,job,10,'cash',gen_random_uuid());
    raise exception 'Mechanic registered a payment';
  exception when insufficient_privilege then null;
  end;

  perform pg_temp.as_member('viewer');
  if (select count(*) from public.work_order_list where workshop_id = shop) <> 2
     or exists (select from public.work_order_notes) then
    raise exception 'Viewer read scope is wrong';
  end if;
  begin
    perform public.update_work_order(shop,job,2,'{"note":"Unexpected edit"}');
    raise exception 'Viewer edited order';
  exception when insufficient_privilege then null;
  end;
  update public.workshop_members set role = 'owner' where workshop_id = shop;
  get diagnostics rows_changed = row_count;
  if rows_changed <> 0 then raise exception 'Viewer escalated role'; end if;

  perform pg_temp.as_member('owner');
  update public.employees set archived_at = now() where id = tech;
  update public.workshop_members set is_active = false where workshop_id = shop and role = 'manager';

  perform pg_temp.as_member('mechanic');
  if exists (select from public.work_orders where id = job) then raise exception 'Archived mechanic read order'; end if;
  begin
    perform public.update_work_order(shop,job,2,'{"note":"Unexpected edit"}');
    raise exception 'Archived mechanic edited order';
  exception when insufficient_privilege then null;
  end;
  perform pg_temp.as_member('manager');
  if exists (select from public.workshops where id = shop) then raise exception 'Inactive manager has access'; end if;
end
$roles$;

rollback;
