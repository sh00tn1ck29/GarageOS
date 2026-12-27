# GarageOS database

The migrations target Supabase PostgreSQL 17 with Supabase Auth. Keep `garageos_private` outside the Data API's exposed schemas. The browser should use a publishable key and a signed-in user's session. Follow the [React setup instructions](../README.md#supabase-setup) to connect the application. MSW fixtures remain available for local demos.

## Schema history

| Migration                                                                               | Purpose                                                                                                                 |
| --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| [Core](migrations/20261226195939_garageos_core.sql)                                     | Workshop membership, directories, work orders, history, payments, counters, foreign keys, grants and row-level security |
| [Order API](migrations/20261226200003_garageos_order_api.sql)                           | Transactional creation, updates and payments                                                                            |
| [Read models](migrations/20261226200006_garageos_read_models.sql)                       | Seven views, order details and dashboard queries                                                                        |
| [Item permissions](migrations/20261227190300_garageos_item_permissions.sql)             | Expose the ability to edit order items without disclosing payment details                                               |
| [Item permission grants](migrations/20261227190709_garageos_item_permission_grants.sql) | Preserve the existing backend role's access to order details                                                            |

The filenames match the Supabase migration log. Apply them in order to a fresh Supabase environment. Use a new migration for changes to a deployed schema. No user account, business records or demo fixtures are provisioned by these migrations.

## Access and onboarding

A signed-in user calls `create_workshop(p_name, p_address, p_phone, p_email)` once per new workshop. The RPC creates the owner membership atomically and returns the workshop UUID. Query `workshop_members` for the user's active memberships before choosing the current workshop. Always pass the selected workshop UUID to queries, including list filters, and isolate cached data per workshop. The React application mounts a new query client when the workshop, role or linked employee changes.

| Role       | Access                                                                                                                                                                           |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `owner`    | All workshop operations, settings and membership administration                                                                                                                  |
| `manager`  | Maintain directories, create and edit orders, record payments                                                                                                                    |
| `mechanic` | Read assigned jobs and related customer, vehicle and employee records. Add notes, edit unpaid job items and set repair statuses on active assigned jobs. Payment data is hidden. |
| `viewer`   | Read directories, orders, financial data and summaries. Internal order notes are hidden.                                                                                         |

In **Settings → Team access**, the owner adds an existing Auth user by inserting `workshop_id`, `user_id`, `role` and an optional `employee_id` into `workshop_members`. Mechanics require an employee in the same workshop. Deactivating a membership or archiving a linked mechanic revokes that access. Employees can exist without login accounts.

## Data API

- Use `customers`, `vehicles` and `employees` for directory writes. Supply `workshop_id` on insert. Send absent optional email addresses as SQL null. The database allocates codes and sets registration dates. Vehicle ownership is fixed. Archive employees and vehicles with `archived_at`. Only unreferenced customers and vehicles can be deleted.
- Use `customer_summary`, `vehicle_summary`, `employee_summary` and `work_order_list` for directories and histories. Use `id` for joins, edits and routes. Display `code` or `order_number`. Transform SQL names and enum values such as `in_progress` to the existing React format at the API boundary.
- Each order contains snapshots of the customer name, phone, vehicle name and registration at intake. Current directory data is available through the related IDs. Changing a directory record leaves historical snapshots intact.
- Use `work_order_totals` for labor, parts and totals. Use `work_order_payment_summary` for the paid amount, remaining balance and full payment date. `daily_revenue` groups actual payments by local calendar day.
- Use `get_work_order_details(p_workshop_id, p_order_id)` to load the header, services, parts, timeline and notes. The `can_edit_items` field accounts for role, assignment, order status and the payment lock. `update_work_order` checks permissions again when saving. An unavailable order returns null.

### Write RPCs

`create_work_order(p_workshop_id, p_data, p_idempotency_key)` returns a UUID. The required JSON keys are `customer_id`, `vehicle_id`, `service` and `description`. Select or create the complete customer and vehicle records first. The vehicle must belong to that customer and be active. A new job defaults to pending with normal priority and the workshop's current date.

The following payload uses placeholder IDs.

```json
{
  "customer_id": "<customer UUID>",
  "vehicle_id": "<vehicle UUID>",
  "mechanic_id": null,
  "service": "Oil change",
  "description": "Replace oil and filter",
  "mileage_at_intake_km": 80000,
  "items": [
    { "kind": "service", "name": "Labor", "quantity": 1, "unit_price": 120 },
    { "kind": "part", "name": "Oil", "quantity": 4, "unit_price": 25.5 }
  ],
  "note": "Call before pickup"
}
```

`update_work_order(p_workshop_id, p_order_id, p_version, p_changes)` returns the new version. Submit a patch with just the changed fields. A `note` appends one entry. Including `items` replaces the entire list of service and part lines. Omit it for unrelated edits. Changes to `status` automatically update the timeline and completion date. A stale version raises SQLSTATE `40001`. Reload and reconcile before retrying.

`register_payment(p_workshop_id, p_order_id, p_amount, p_method, p_idempotency_key, p_reference)` returns a payment UUID. The reference is optional. Amounts are in PLN with two decimal places. Completion and payment are independent. Payments may be partial but cannot exceed the balance. After the first payment, the order cannot be cancelled, returned to draft or have its items replaced. Refunds are outside the current API.

Generate one UUID per creation or payment attempt and reuse it for network retries of the same request. Reusing the key with a different payload raises `23505`. Authorization errors use `42501`.

### Dashboard

Call `get_dashboard_statistics(p_workshop_id, p_from, p_to)` and `get_revenue_series(p_workshop_id, p_from, p_to)` with inclusive dates spanning 1–366 days. Orders are filtered by start date. Drafts are excluded. The service metric counts distinct vehicles. Revenue uses the payment date in the workshop timezone and fills missing days with zero. Customer spending and vehicle repair costs follow completed job totals independently of payments.

For recent orders, filter `work_order_list` by workshop, exclude drafts, sort by `created_at` descending with `id` as a tie breaker, and limit to five.

## Verification

`npm run test:db` starts an empty, in-memory PostgreSQL 17 database with PGlite, creates minimal Auth roles and `auth.uid()`, applies every migration and runs all SQL suites in `supabase/tests`. This checks SQL behavior without using a connection string. It does not exercise email delivery or the PostgREST HTTP layer.

To check a full local Supabase stack, use an administrative connection to a disposable database after all migrations. The tests temporarily insert synthetic Auth users, impersonate authenticated roles and roll back their fixtures. PostgreSQL sequence values can still advance.

```sh
psql "$LOCAL_DATABASE_URL" -X -v ON_ERROR_STOP=1 -f supabase/tests/garageos.sql
psql "$LOCAL_DATABASE_URL" -X -v ON_ERROR_STOP=1 -f supabase/tests/roles.sql
```

The first suite checks tenant isolation, item totals, status history, conflicting edits, payment retries and the dashboard. The second covers role boundaries, RPC privileges, item locks, assignment, pausing and restoring team access, duplicate plates and multiple repairs for one vehicle.
