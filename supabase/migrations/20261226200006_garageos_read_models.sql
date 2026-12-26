-- The caller's table policies also apply when a view is used through PostgREST.
-- Compute each one-to-many aggregate separately to avoid multiplying amounts.
create view public.work_order_totals with (security_invoker = true) as
select o.workshop_id, o.id as work_order_id,
       lines.labor_cost, lines.parts_cost, lines.labor_cost + lines.parts_cost as total_cost
from public.work_orders o
cross join lateral (
  select coalesce(sum(i.quantity * i.unit_price) filter (where i.kind = 'service'), 0) as labor_cost,
         coalesce(sum(i.quantity * i.unit_price) filter (where i.kind = 'part'), 0) as parts_cost
  from public.work_order_items i
  where i.workshop_id = o.workshop_id and i.work_order_id = o.id
) lines;

create view public.work_order_payment_summary with (security_invoker = true) as
select t.workshop_id, t.work_order_id, t.total_cost, p.paid_amount,
       t.total_cost - p.paid_amount as balance_due,
       case when p.paid_amount >= t.total_cost
            then (p.last_payment at time zone w.timezone)::date end as payment_date,
       p.last_payment is not null and p.paid_amount >= t.total_cost as is_paid
from public.work_order_totals t
join public.workshops w on w.id = t.workshop_id
cross join lateral (
  select coalesce(sum(amount), 0) as paid_amount, max(paid_at) as last_payment
  from public.payments
  where workshop_id = t.workshop_id and work_order_id = t.work_order_id
) p
where garageos_private.member_role(t.workshop_id) is distinct from 'mechanic';

create view public.work_order_list with (security_invoker = true) as
select o.id, o.workshop_id, o.order_number, o.version, o.created_at, o.updated_at,
       o.customer_id, o.customer_name as customer, o.customer_phone as phone,
       o.vehicle_id, o.vehicle_name as vehicle, o.registration,
       o.mechanic_id, e.first_name || ' ' || e.last_name as mechanic,
       o.service, o.description, o.priority, o.mileage_at_intake_km, o.status,
       o.start_date, o.deadline, o.completed_on,
       t.labor_cost, t.parts_cost, t.total_cost
from public.work_orders o
join public.work_order_totals t on t.workshop_id = o.workshop_id and t.work_order_id = o.id
left join public.employees e on e.workshop_id = o.workshop_id and e.id = o.mechanic_id;

create view public.customer_summary with (security_invoker = true) as
select c.*,
       (select count(*) from public.vehicles v
        where v.workshop_id = c.workshop_id and v.owner_id = c.id) as vehicle_count,
       s.order_count, s.completed_count, s.active_count, s.total_spending
from public.customers c
cross join lateral (
  select count(*) as order_count,
         count(*) filter (where o.status = 'completed') as completed_count,
         count(*) filter (where o.status not in ('draft', 'cancelled', 'completed')) as active_count,
         coalesce(sum(o.total_cost) filter (where o.status = 'completed'), 0) as total_spending
  from public.work_order_list o
  where o.workshop_id = c.workshop_id and o.customer_id = c.id
) s;

create view public.vehicle_summary with (security_invoker = true) as
select v.*,
       jsonb_build_object('id', c.id, 'name', c.first_name || ' ' || c.last_name, 'phone', c.phone) as owner,
       case when v.archived_at is not null then 'archived'
            when s.in_service then 'in_service'
            when s.booked then 'booked'
            else 'ready' end as status,
       s.order_count, s.last_service, s.repair_costs
from public.vehicles v
join public.customers c on c.workshop_id = v.workshop_id and c.id = v.owner_id
cross join lateral (
  select count(*) as order_count,
         bool_or(o.status in ('in_progress', 'awaiting_parts', 'quality_check')) as in_service,
         bool_or(o.status in ('pending', 'scheduled')) as booked,
         max(o.start_date) filter (where o.status = 'completed') as last_service,
         coalesce(sum(o.total_cost) filter (where o.status = 'completed'), 0) as repair_costs
  from public.work_order_list o
  where o.workshop_id = v.workshop_id and o.vehicle_id = v.id
) s;

create view public.employee_summary with (security_invoker = true) as
select e.*, s.active_count, s.completed_count
from public.employees e
cross join lateral (
  select count(*) filter (where o.status not in ('draft', 'cancelled', 'completed')) as active_count,
         count(*) filter (where o.status = 'completed') as completed_count
  from public.work_orders o
  where o.workshop_id = e.workshop_id and o.mechanic_id = e.id
) s;

create view public.daily_revenue with (security_invoker = true) as
select p.workshop_id, (p.paid_at at time zone w.timezone)::date as date,
       sum(p.amount) as revenue
from public.payments p
join public.workshops w on w.id = p.workshop_id
group by p.workshop_id, (p.paid_at at time zone w.timezone)::date;

create function public.get_work_order_details(p_workshop_id uuid, p_order_id uuid)
returns jsonb
language sql stable security invoker
set search_path = ''
as $$
  select to_jsonb(o) || jsonb_build_object(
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

-- Order metrics follow the start-date filter. Revenue follows the payment
-- date in the workshop's timezone, including payments for older repairs.
create function public.get_dashboard_statistics(p_workshop_id uuid, p_from date, p_to date)
returns table (
  total_revenue numeric,
  active_work_orders bigint,
  vehicles_in_service bigint,
  completed_jobs bigint,
  status_counts jsonb
)
language plpgsql stable security invoker
set search_path = ''
as $$
begin
  if p_from is null or p_to is null or not isfinite(p_from) or not isfinite(p_to)
     or p_to < p_from or p_to - p_from > 365 then
    raise exception 'Choose a period between 1 and 366 days' using errcode = '22023';
  end if;

  return query
  select case when garageos_private.member_role(w.id) = 'mechanic' then null
         else coalesce((
           select sum(p.amount) from public.payments p
           where p.workshop_id = w.id
             and p.paid_at >= (p_from::timestamp at time zone w.timezone)
             and p.paid_at < ((p_to + 1)::timestamp at time zone w.timezone)
         ), 0) end,
         s.active, s.in_service, s.completed, s.counts
  from public.workshops w
  cross join lateral (
    select count(*) filter (where o.status not in ('completed', 'cancelled')) as active,
           count(distinct o.vehicle_id) filter (
             where o.status in ('in_progress', 'awaiting_parts', 'quality_check')
           ) as in_service,
           count(*) filter (where o.status = 'completed') as completed,
           jsonb_build_object(
             'pending', count(*) filter (where o.status = 'pending'),
             'scheduled', count(*) filter (where o.status = 'scheduled'),
             'in_progress', count(*) filter (where o.status = 'in_progress'),
             'awaiting_parts', count(*) filter (where o.status = 'awaiting_parts'),
             'quality_check', count(*) filter (where o.status = 'quality_check'),
             'completed', count(*) filter (where o.status = 'completed'),
             'cancelled', count(*) filter (where o.status = 'cancelled')
           ) as counts
    from public.work_orders o
    where o.workshop_id = w.id and o.status <> 'draft' and o.start_date between p_from and p_to
  ) s
  where w.id = p_workshop_id;
end;
$$;

create function public.get_revenue_series(p_workshop_id uuid, p_from date, p_to date)
returns table (date date, revenue numeric)
language plpgsql stable security invoker
set search_path = ''
as $$
begin
  if p_from is null or p_to is null or not isfinite(p_from) or not isfinite(p_to)
     or p_to < p_from or p_to - p_from > 365 then
    raise exception 'Choose a period between 1 and 366 days' using errcode = '22023';
  end if;

  return query
  select p_from + d.n, coalesce(r.revenue, 0)
  from public.workshops w
  cross join generate_series(0, p_to - p_from) d(n)
  left join public.daily_revenue r on r.workshop_id = w.id and r.date = p_from + d.n
  where w.id = p_workshop_id and garageos_private.member_role(w.id) is distinct from 'mechanic'
  order by d.n;
end;
$$;

revoke all on public.work_order_totals, public.work_order_payment_summary, public.work_order_list,
  public.customer_summary, public.vehicle_summary, public.employee_summary, public.daily_revenue
  from public, anon, authenticated, service_role;
grant select on public.work_order_totals, public.work_order_payment_summary, public.work_order_list,
  public.customer_summary, public.vehicle_summary, public.employee_summary, public.daily_revenue
  to authenticated, service_role;

revoke all on function public.get_work_order_details(uuid, uuid),
  public.get_dashboard_statistics(uuid, date, date), public.get_revenue_series(uuid, date, date)
  from public, anon, authenticated, service_role;
grant execute on function public.get_work_order_details(uuid, uuid),
  public.get_dashboard_statistics(uuid, date, date), public.get_revenue_series(uuid, date, date)
  to authenticated, service_role;
