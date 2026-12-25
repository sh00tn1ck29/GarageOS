import { createBrowserRouter } from 'react-router';

import { CustomerDetailsPage } from '@/pages/customer-details';
import { CustomersPage } from '@/pages/customers';
import { DashboardPage } from '@/pages/dashboard';
import { EmployeesPage } from '@/pages/employees';
import { NotFoundPage } from '@/pages/not-found';
import { OrderDetailsPage } from '@/pages/order-details';
import { SettingsPage } from '@/pages/settings';
import { VehicleDetailsPage } from '@/pages/vehicle-details';
import { VehiclesPage } from '@/pages/vehicles';
import { WorkOrdersPage } from '@/pages/work-orders';

import { MainLayout } from '../../layouts/MainLayout/MainLayout';
export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'work-orders', element: <WorkOrdersPage /> },
      { path: 'work-orders/:id', element: <OrderDetailsPage /> },
      { path: 'customers', element: <CustomersPage /> },
      { path: 'customers/:id', element: <CustomerDetailsPage /> },
      { path: 'vehicles', element: <VehiclesPage /> },
      { path: 'vehicles/:id', element: <VehicleDetailsPage /> },
      { path: 'employees', element: <EmployeesPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
