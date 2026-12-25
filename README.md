# GarageOS

Frontend foundation for an automotive workshop management CRM. This initial project provides architecture, routing, providers, and styling tokens; pages contain titles only.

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

| URL                | Page               |
| ------------------ | ------------------ |
| `/`                | Dashboard          |
| `/work-orders`     | Work Orders        |
| `/work-orders/:id` | Work Order Details |
| `/customers`       | Customers          |
| `/customers/:id`   | Customer Details   |
| `/vehicles`        | Vehicles           |
| `/vehicles/:id`    | Vehicle Details    |
| `/employees`       | Employees          |
| `/settings`        | Settings           |
| `*`                | Not Found          |

`createBrowserRouter` defines nested pages. `RouterProvider` renders them through MainLayout's `Outlet`. Empty layout areas reserve room for future Sidebar and Header widgets.

A single QueryClient is created outside React rendering in `app/providers/query`. Queries use a one-minute stale time and one retry; mutations do not retry. There are no API calls or business queries.

### Styling

Keep component SCSS beside the component. Use BEM: `.block`, `.block__element`, `.block--modifier`. Sass modules use `@use`; shared variables, breakpoints, and mixins live in `shared/styles`. Global reset, typography, and theme definitions live in `app/styles`.

Dark colors are the default. Set `data-theme="light"` or `data-theme="dark"` on the root HTML element to select the prepared palettes. Theme colors and semantic status colors use CSS custom properties. Theme switching UI is intentionally deferred. Spacing and typography use Sass variables. Shared mixins provide responsive breakpoints and a focus ring.

No business logic, CRUD, authentication, mock data, backend, or finished UI is implemented yet.
