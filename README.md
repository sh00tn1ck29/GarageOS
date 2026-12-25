# GarageOS

Frontend foundation for an automotive workshop management CRM. The application provides architecture, routing, providers, styling tokens, a responsive sidebar, and a header. Dashboard includes a workshop statistics widget and a new order action; other pages remain placeholders.

## Technology

React, TypeScript (strict mode), Vite, React Router, TanStack Query, Sass with BEM, ESLint, and Prettier. Inter is bundled locally through `@fontsource/inter`, with no external font requests.

## Getting started

Use Node.js 22.13+ (22.x) or Node.js 24+ and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To inspect a production build, run `npm run build` followed by `npm run preview`. Production hosting must rewrite application URLs to `index.html` for browser routing.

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

## Architecture

```text
src/
  app/
    providers/{router,query}/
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
    settings/
    not-found/
  widgets/{sidebar,header}/
  features/
  entities/{customer,vehicle,work-order,employee,service}/
  shared/
    api/
    assets/{icons,images,fonts}/
    config/
    lib/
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
| `/work-orders/:id` | Work Order Details       |
| `/customers`       | Customers                |
| `/customers/:id`   | Customer Details         |
| `/vehicles`        | Vehicles                 |
| `/vehicles/:id`    | Vehicle Details          |
| `/employees`       | Employees                |
| `/settings`        | Settings                 |
| `*`                | Not Found                |

`createBrowserRouter` defines nested pages. `RouterProvider` renders them through MainLayout's `Outlet`. The Sidebar widget is shared across all routes. Its NavLink items highlight the current section, including detail pages, and become an icon rail on narrow screens. Route paths are centralized in `shared/config/routes.ts`. The Header widget provides route-aware breadcrumbs, sidebar collapse, a page search dialog (Ctrl/Cmd+K), a theme toggle, an empty notifications popover, and a workspace settings shortcut. Search currently covers application sections; business data search and notification delivery are deferred.

A single QueryClient is created outside React rendering in `app/providers/query`. Queries use a one-minute stale time and one retry; mutations do not retry. There are no API calls or business queries.

### Styling

Keep component SCSS beside the component. Use BEM: `.block`, `.block__element`, `.block--modifier`. Sass modules use `@use`; shared variables, breakpoints, and mixins live in `shared/styles`. Global reset, typography, and theme definitions live in `app/styles`.

Dark colors are the default. Set `data-theme="light"` or `data-theme="dark"` on the root HTML element to select the prepared palettes. Theme colors and semantic status colors use CSS custom properties. The header theme toggle updates `data-theme` and persists the selection under `garageos.theme` in localStorage. Dark is the default when no preference exists. Theme switching also works without storage access. Spacing and typography use Sass variables. Shared mixins provide responsive breakpoints and a focus ring.

Business logic, CRUD, authentication, mock data, and backend integration are not implemented yet.

## Dashboard

`widgets/workshop-statistics` displays four metric cards: total revenue, active work orders, vehicles in service, and completed jobs. Dashboard explicitly passes the empty state until a data source is connected. Unavailable metric values appear as `?`. No sample figures or API requests are included. The dashboard shows the current local date, and its New Work Order link opens `/work-orders/new`. This route renders the work order form and has its own breadcrumb entry before the dynamic detail route.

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

## New work order form

`features/create-work-order` exposes `WorkOrderForm` and `WorkOrderFormValues` through its public API. The page at `/work-orders/new` composes the form without a submit callback. Its Check details action validates inputs and confirms that the details are ready without saving an order or changing the order list.

The form covers customer contact details, vehicle identification and mileage, service title and description, priority, an optional technician name, scheduled and due dates, and internal notes. The overview updates as the user types. Technician assignment is currently a free-text field; there is no employee directory or seeded data.

Validation is isolated in `model/validation.ts`. It checks required fields, phone and email formats, a 17-character VIN, whole non-negative mileage, valid calendar dates, and due-date ordering. Invalid submission focuses the first failing field. Inputs have accessible labels and associated error messages.

A future parent can pass `onSubmit(values)` to receive validated, trimmed form values; registration and VIN are uppercased. All values, including mileage and optional date fields, remain form strings (empty strings for omitted values). This is a form contract, not a persisted entity or API payload. Data mapping, async submission, persistence, and adding to the work order list are deferred. Form values currently live only in React state and reset when the page is reloaded or unmounted.
