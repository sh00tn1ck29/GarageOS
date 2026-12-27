# GarageOS

**[Live demo](https://garageos-psi.vercel.app/)**

GarageOS is a workshop CRM for managing customers, vehicles, employees, repair orders and payments. Each workshop has its own team and dashboard.

## Desktop screenshots

These screenshots show a workshop with sample data. Select any image to view it at full size.

[![Workshop dashboard with key metrics, charts and recent orders][dashboard]][dashboard]

|                                Work orders                                |                                 Order details                                 |
| :-----------------------------------------------------------------------: | :---------------------------------------------------------------------------: |
|     [![Repair orders with status filters][work-orders]][work-orders]      |      [![Order timeline, costs and notes][order-details]][order-details]       |
|                               **Customers**                               |                                 **Vehicles**                                  |
|               [![Customer directory][customers]][customers]               |                  [![Vehicle directory][vehicles]][vehicles]                   |
|                            **Vehicle profile**                            |                               **Edit vehicle**                                |
| [![Vehicle details and repair history][vehicle-profile]][vehicle-profile] |             [![Vehicle editing form][edit-vehicle]][edit-vehicle]             |
|                               **Employees**                               |                             **Employee profile**                              |
|            [![Workshop team and roles][employees]][employees]             | [![Mechanic profile and assigned orders][employee-profile]][employee-profile] |

<details>
<summary>Sign-in screen</summary>

[![GarageOS sign-in form][sign-in]][sign-in]

</details>

[dashboard]: docs/screenshots/desktop/dashboard.png
[work-orders]: docs/screenshots/desktop/work-orders.png
[order-details]: docs/screenshots/desktop/order-details.png
[customers]: docs/screenshots/desktop/customers.png
[vehicles]: docs/screenshots/desktop/vehicles.png
[vehicle-profile]: docs/screenshots/desktop/vehicle-profile.png
[edit-vehicle]: docs/screenshots/desktop/edit-vehicle.png
[employees]: docs/screenshots/desktop/employees.png
[employee-profile]: docs/screenshots/desktop/employee-profile.png
[sign-in]: docs/screenshots/desktop/sign-in.png

## Technology

React, TypeScript (strict mode), Vite, React Router, Zustand, React Hook Form, TanStack Query, Recharts, Sass with BEM, ESLint, and Prettier. Mock Service Worker (MSW) provides local API responses during development. Inter is bundled locally through `@fontsource/inter`, with no external font requests.

## Getting started

Use Node.js 22.13+ (22.x) or Node.js 24+ and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To inspect a production build, run `npm run build` followed by `npm run preview`. Production hosting must rewrite application URLs to `index.html` for browser routing.

### Supabase setup

The app uses Supabase Auth and Postgres when both Supabase variables are set. Without them, the development server starts a local MSW demo. Production builds exclude the demo.

1. For a fresh project, apply the [database migrations](supabase/README.md) in filename order. Existing installations should run only pending migrations.
2. Copy `.env.example` to `.env.local`. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` to the project URL and its `sb_publishable_` key. Vite embeds these values in the client bundle. Keep database passwords and privileged keys out of client configuration.
3. Enable email authentication. Add the application origin with a trailing slash to the [Supabase redirect allowlist](https://supabase.com/docs/guides/auth/redirect-urls). For local development use `http://localhost:3000/` and start Vite with `npm run dev -- --port 3000 --strictPort`. Set the deployed URL as the Site URL for production.
4. Sign up, confirm the email if prompted, then create the first workshop. The creator becomes the owner. Sign out, switch workshops or create another workshop from **Settings → Account**.

To join an existing workshop, open **Joining an existing workshop?** on the setup screen or **Show my account ID** in Settings. Share the ID with the workshop owner. The owner uses **Settings → Team access → Add team member** to assign a role. A mechanic needs an active employee record in the same workshop. Select **Refresh access** on the setup screen after access is granted. This flow uses existing accounts and sends no invitations.

The [database guide](supabase/README.md) describes roles, permissions, payment rules and SQL checks. API routes beginning with `/api` in the sections below describe the optional REST and MSW adapters.

## Scripts

| Command                | Purpose                                               |
| ---------------------- | ----------------------------------------------------- |
| `npm run dev`          | Start the development server                          |
| `npm run build`        | Typecheck and build to `dist/`                        |
| `npm run preview`      | Serve the production build locally                    |
| `npm run lint`         | Check code and architecture, with no warnings allowed |
| `npm run lint:fix`     | Apply automatic lint fixes                            |
| `npm run format`       | Format project files                                  |
| `npm run format:check` | Check formatting                                      |
| `npm run typecheck`    | Check TypeScript without emitting files               |
| `npm run test:db`      | Run migrations and SQL tests in memory with PGlite    |

## Architecture

```text
src/
  app/
    mocks/
    providers/{auth,router,query}/
    layouts/MainLayout/
    styles/
    App.tsx
    index.ts
  pages/
    dashboard/
    work-orders/
    order-details/
    customers/
    customer-details/
    vehicles/
    vehicle-details/
    employees/
    employee-details/
    settings/
    not-found/
  widgets/{sidebar,header,workshop-statistics,revenue-chart,work-order-status,recent-work-orders}/
  features/
  entities/{customer,vehicle,work-order,employee,service}/
  shared/
    api/
    assets/{icons,images,fonts}/
    config/
    lib/
    model/
    styles/
    types/
    ui/
  main.tsx
```

Dependency direction is `app � pages � widgets � features � entities � shared`. Higher layers may import lower layers. Independent slices in the same layer cannot import one another. App and shared are organized as segments, rather than business slices. Empty future directories use `.gitkeep`.

Every implemented page has `ui/<Name>Page.tsx` and an `index.ts` public API. Add `ui`, `model`, `api`, `lib`, or `config` segments to future slices only as needed. Shared code must remain business independent. There is no processes layer.

### Imports

Use `@/` between slices and relative imports within a slice. Import business slices through their public API:

```tsx
import { DashboardPage } from '@/pages/dashboard';
```

Both TypeScript and Vite resolve `@` to `src`. The local ESLint architecture rule checks static imports, re-exports, and literal dynamic imports for layer direction, slice isolation, public APIs, and relative/absolute import conventions. Use literal import paths so architecture checks can resolve them. Import sorting is enforced and can be fixed with `npm run lint:fix`. Strict TypeScript and ESLint detect unused imports and variables.

### Routing and providers

| URL                | Page                     |
| ------------------ | ------------------------ |
| `/`                | Redirect to `/dashboard` |
| `/dashboard`       | Dashboard                |
| `/work-orders`     | Work Orders              |
| `/work-orders/new` | New Work Order           |
| `/work-orders/:id` | Work Order Details       |
| `/customers`       | Customers                |
| `/customers/:id`   | Customer Details         |
| `/vehicles`        | Vehicles                 |
| `/vehicles/:id`    | Vehicle Details          |
| `/employees`       | Employees                |
| `/employees/:id`   | Employee Details         |
| `/settings`        | Settings                 |
| `*`                | Not Found                |

`createBrowserRouter` defines nested pages. `RouterProvider` renders them through MainLayout's `Outlet`. The Sidebar widget is shared across all routes. Its NavLink items highlight the current section, including detail pages, and become an icon rail on narrow screens. Route paths are centralized in `shared/config/routes.ts`. The Header widget provides route-aware breadcrumbs, sidebar collapse, a page search dialog (Ctrl/Cmd+K), a theme toggle, an empty notifications popover, and a workspace settings shortcut. Search currently covers application sections; business data search and notification delivery are deferred.

### State management

- Zustand manages global client state. The UI store in `shared/model/useUiStore.ts` holds the current theme and sidebar visibility. In demo mode the workshop store persists contact details locally. Supabase workspaces load them from the database.
- React Hook Form manages form values, errors and submission. Each form owns its data for the lifetime of the component.
- Component state controls the Dashboard dialog and the header search text.
- TanStack Query manages server state. Each signed-in user has a membership cache. Switching workshop, role or linked employee mounts a fresh query client for business data. Supabase returns status counts and statistics together. Revenue and recent orders load separately.

### Settings

In `/settings`, the owner can edit the workshop name, address, phone number and email. Saving updates the sidebar. The owner can also edit roles and pause or restore team access. Theme preferences stay local to the browser.

With MSW enabled, **Reset Demo Data** asks for confirmation before removing local changes to customers, vehicles, employees, work orders, workshop details and the theme. The page reloads with the original demo records and dark theme. Other browser storage is preserved.

### Local API with MSW

To run the demo even when Supabase is configured, set `VITE_ENABLE_MSW=true` and restart Vite. The Vite plugin serves the worker script. The application starts the worker before rendering React and labels the Dashboard with “Mock data”. Browser setup and handlers live in `src/app/mocks`. Each handler delays the response by 350 ms to make loading states visible.

Open these paths directly in the development server to test each scenario.

| Path                    | Dashboard response                                                               |
| ----------------------- | -------------------------------------------------------------------------------- |
| `/dashboard`            | Sample statistics, order statuses, five recent orders and an empty revenue chart |
| `/dashboard?mock=demo`  | The same orders and statistics plus 90 days of daily revenue in PLN              |
| `/dashboard?mock=empty` | Empty statistics, charts and recent orders                                       |
| `/dashboard?mock=error` | HTTP 503 for all four requests, with independent retry buttons                   |

The client uses `GET /api/dashboard/statistics` for `WorkshopStatisticsData` and `GET /api/dashboard/revenue` for `DailyRevenue[]`. The mock revenue card shows today's amount. The order form still performs local validation only.

To use the legacy REST adapter, remove both Supabase variables, put the following settings in `.env.local` and restart Vite. Replace `/api` with the backend base URL for a separate host.

```dotenv
VITE_ENABLE_MSW=false
VITE_API_BASE_URL=/api
```

Production builds exclude MSW. Configure Supabase or `VITE_API_BASE_URL` at build time. With both backends disabled, the four widgets stay empty and skip requests.

### Styling

Keep component SCSS beside the component. Use BEM: `.block`, `.block__element`, `.block--modifier`. Sass modules use `@use`; shared variables, breakpoints, and mixins live in `shared/styles`. Global reset, typography, and theme definitions live in `app/styles`.

Dark colors are the default. Set `data-theme="light"` or `data-theme="dark"` on the root HTML element to select the prepared palettes. Theme colors and semantic status colors use CSS custom properties. The header theme toggle updates `data-theme` and persists the selection under `garageos.theme` in localStorage. Dark is the default when no preference exists. Theme switching also works without storage access. Spacing and typography use Sass variables. Shared mixins provide responsive breakpoints and a focus ring.

## Dashboard

`widgets/workshop-statistics` displays total revenue, active work orders, vehicles in service, and completed jobs. Unavailable metric values appear as `—`. The dashboard uses the workshop timezone in Supabase mode and the browser date in demo mode, and its New Work Order button opens a modal dialog over Dashboard without changing the route.

### Statistics data contract

Import the widget and its public types from `@/widgets/workshop-statistics`.
`WorkshopStatisticsData` contains `totalRevenue`, `activeWorkOrders`, `vehiclesInService`, and `completedJobs`. Every field is a `number | null`; revenue is expressed in major currency units (for example, PLN rather than grosz). Zero is a valid value. Null and non-finite numbers display an unavailable marker. A ready payload with no available metrics shows the empty message.

`WorkshopStatisticsProps` is a discriminated union:

| Status    | Additional props                        | Display                                                 |
| --------- | --------------------------------------- | ------------------------------------------------------- |
| `empty`   | None                                    | Empty message and unavailable values                    |
| `loading` | None                                    | Static skeletons and accessible loading status          |
| `error`   | Optional `onRetry` callback             | Error message; retry button when a callback is provided |
| `ready`   | Required `data: WorkshopStatisticsData` | Formatted metrics, including partially available data   |

All states accept optional `locale` (default `en-GB`) and `currency` (default `PLN`, a valid ISO 4217 currency code). Counts use integer formatting, and revenue uses the currency's standard decimal precision. The data source controls state transitions and retry behavior; the widget does not fetch or cache data.

Once the parent has obtained statistics, render:

```tsx
<WorkshopStatistics
  status="ready"
  data={statistics}
  locale="pl-PL"
  currency="PLN"
/>
```

### Revenue chart

`RevenueChart` from `@/widgets/revenue-chart` shows daily revenue including partial payments. The Recharts plot loads separately. The chart covers the last 7, 30 (default), or 90 calendar days including today. An empty array keeps the chart empty.

Pass `status="ready"` with a `data` array of `DailyRevenue` entries. Supply one entry per shop day with a local `date` in `YYYY-MM-DD` format and `revenue` in major currency units. Missing dates, null amounts and non-finite numbers leave gaps. Zero is a valid amount. The widget also supports `loading` and `error` with an optional `onRetry` for errors. The default locale is `en-GB` and the default currency is `PLN`.

### Work order status

The Dashboard passes `days` and `onPeriodChange` to `RevenueChart`. The selection sets the date range for both charts and the order metrics. Statistics and `GET /api/dashboard/work-order-status` receive inclusive `from` and `to` dates in `YYYY-MM-DD` format.

`WorkOrderStatus` from `@/widgets/work-order-status` renders a Recharts ring and a linked legend. The response is a `WorkOrderStatusCounts` object with non-negative counts for `inProgress`, `completed`, `scheduled`, `awaitingParts`, `pending`, `qualityCheck` and `cancelled`. The centre shows the sum. All-zero counts display the empty state. Legend links apply `status`, `from` and `to` filters to the Work Orders list.

### Recent work orders

`GET /api/dashboard/recent-work-orders` returns `WorkOrderSummary[]` in newest-first order. Each summary contains `id`, `vehicle`, `customer`, `service`, `status` and `totalCost` in PLN. The status chart and the table use the same labels and colours from `entities/work-order`.

`RecentWorkOrders` displays the first five results regardless of the chart period. Column buttons sort these rows locally. Order IDs and the View Details action link to `/work-orders/:id`. View All Orders opens `/work-orders`.

## Work Orders

`GET /api/work-orders` returns the full list in newest-first order. Each `WorkOrderListItem` extends the summary with `registration`, `mechanicId`, `mechanic`, `startDate` and `deadline`. Dates are local calendar dates in `YYYY-MM-DD` format. A mechanic or deadline can be null.

The shared `WorkOrdersTable` in `entities/work-order` renders both the Dashboard preview and the full table. Work Orders filters and sorts the entire list locally before displaying ten orders per page. Previous and Next update the `page` URL parameter. Changing filters or sorting returns to page one. The Dashboard preview remains limited to five orders.

The URL stores the sort column in `sort` and the direction in `direction` (`asc` or `desc`). Use `q` for an order ID, customer, vehicle or registration, `status` for the status label, `mechanic` for an employee ID or `Unassigned`, and `from` and `to` for inclusive start dates. Older links using a mechanic's name still work. Clear Filters removes all five filters.

View Details opens the existing order route. In Supabase mode, customer and vehicle details are snapshots from intake. Owners and managers can edit the service, mechanic, items and dates. Record Payment logs money already received, including partial payments. The first payment locks items and prevents cancellation. Change Status updates the status or reopens a cancelled order. Cancel Order requires confirmation and keeps the row in the list.

`PATCH /api/work-orders/:id` accepts editable fields or a status key and returns the updated order. The client updates the list cache and invalidates Dashboard data. MSW saves edited orders in browser local storage under `garageos.mock.work-orders.v1` when available. Use `/work-orders?mock=save-error` to test a failed save.

MSW generates 50 orders shared by the table, recent orders and Dashboard status counts. Open `/work-orders?mock=empty` or `/work-orders?mock=error` to check the empty and retry states.

## Customers

The directory at `/customers` supports name, phone, email and customer code searches, sortable columns and ten rows per page. Open a name or View Details to see the profile. The Vehicles tab lists registered vehicles and preselects the customer when adding a vehicle. Service History links to individual work orders. Spending includes completed orders. Create Work Order preloads contact details and lets you choose a registered vehicle.

MSW exposes `GET /api/customers`, `POST /api/customers`, and `GET`, `PATCH` and `DELETE` on `/api/customers/:id`. The profile uses `GET /api/work-orders?customerId=:id` for service history. Customers with linked orders or vehicles cannot be deleted. Customer changes are stored under `garageos.mock.customers.v1` in local storage when available. Use fictional contact information for demos.

## Employees

At `/employees`, search by name, specialization, phone or email and filter by availability. The URL keeps the filters, sort order and page. Select a name to open the profile or a count to open the corresponding list of work orders. The Completed Repairs tab uses `?tab=completed`. Draft and cancelled orders are excluded from both counts.

Add Employee and Edit Employee save contact details, specialization and availability. Work orders reference the employee ID, so renaming a mechanic preserves their assignments. Use Assign Mechanic on a work order to change or clear an assignment.

MSW provides `GET` and `POST /api/employees`, `GET` and `PATCH /api/employees/:id` and `GET /api/work-orders?employeeId=:id`. Employee records persist under `garageos.mock.employees.v1` when local storage is available. Use fictional contact information. Open `/employees?mock=empty`, `/employees?mock=error` or `/employees?mock=save-error` to test the empty, retry and failed save states.

## New work order form

`NewWorkOrderButton` from `features/create-work-order` uses the shared `Dialog` on both Dashboard and Work Orders. Native modal behavior traps focus and makes the background inert. Escape, the close button, and Cancel dismiss the dialog, restore focus to the trigger, and reset the form for its next opening. The dialog scrolls independently while background scrolling is blocked. In Supabase mode, select an existing customer and one of their active vehicles. Use `/work-orders/new` to add missing records directly from the form. Saving calls `create_work_order` and opens the new order. A scheduled date creates a scheduled order. Otherwise the order starts today as pending. The demo and REST forms only validate details.

The form covers customer contact details, vehicle identification and mileage, service title and description, priority, an optional technician, scheduled and due dates, and internal notes. The technician selector shows the team's specializations and availability. The form stores the selected employee ID in `assignedTo` and displays the employee's name in the overview.

React Hook Form uses the resolver in `model/validation.ts` to check required fields, phone and email formats, a 17-character VIN, whole non-negative mileage, valid calendar dates, and due-date ordering. Invalid submission focuses the first failing field. Inputs have accessible labels and associated error messages. The overview uses `useWatch` to subscribe to the fields it displays.

`WorkOrderForm` accepts an optional `onCancel` callback for modal use. Without it, Cancel links back to the work order list. A parent can pass `onSubmit(values)` to receive validated, trimmed form values with uppercase registration and VIN. All values, including mileage and optional date fields, remain strings. Omitted values are empty strings. In Supabase mode the mutation maps the validated fields to database names and types and refreshes the affected lists and dashboard.
