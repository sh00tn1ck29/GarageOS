import { createBrowserRouter, Navigate } from 'react-router';

import { NotFoundPage } from '@/pages/not-found';
import { routePaths } from '@/shared/config/routes';

import { MainLayout } from '../../layouts/MainLayout/MainLayout';
export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    hydrateFallbackElement: <p role="status">Opening GarageOS…</p>,
    children: [
      { index: true, element: <Navigate to={routePaths.dashboard} replace /> },
      {
        path: routePaths.dashboard,
        lazy: {
          Component: async () =>
            (await import('@/pages/dashboard')).DashboardPage,
        },
      },
      {
        path: routePaths.workOrders,
        lazy: {
          Component: async () =>
            (await import('@/pages/work-orders')).WorkOrdersPage,
        },
      },
      {
        path: routePaths.newWorkOrder,
        lazy: {
          Component: async () =>
            (await import('@/pages/new-work-order')).NewWorkOrderPage,
        },
      },
      {
        path: routePaths.orderDetails,
        lazy: {
          Component: async () =>
            (await import('@/pages/order-details')).OrderDetailsPage,
        },
      },
      {
        path: routePaths.customers,
        lazy: {
          Component: async () =>
            (await import('@/pages/customers')).CustomersPage,
        },
      },
      {
        path: routePaths.customerDetails,
        lazy: {
          Component: async () =>
            (await import('@/pages/customer-details')).CustomerDetailsPage,
        },
      },
      {
        path: routePaths.vehicles,
        lazy: {
          Component: async () =>
            (await import('@/pages/vehicles')).VehiclesPage,
        },
      },
      {
        path: routePaths.vehicleDetails,
        lazy: {
          Component: async () =>
            (await import('@/pages/vehicle-details')).VehicleDetailsPage,
        },
      },
      {
        path: routePaths.employees,
        lazy: {
          Component: async () =>
            (await import('@/pages/employees')).EmployeesPage,
        },
      },
      {
        path: routePaths.employeeDetails,
        lazy: {
          Component: async () =>
            (await import('@/pages/employee-details')).EmployeeDetailsPage,
        },
      },
      {
        path: routePaths.settings,
        lazy: {
          Component: async () =>
            (await import('@/pages/settings')).SettingsPage,
        },
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
