import { createBrowserRouter, Navigate } from 'react-router';

import { CustomerDetailsPage } from '@/pages/customer-details';
import { CustomersPage } from '@/pages/customers';
import { DashboardPage } from '@/pages/dashboard';
import { EmployeeDetailsPage } from '@/pages/employee-details';
import { EmployeesPage } from '@/pages/employees';
import { NewWorkOrderPage } from '@/pages/new-work-order';
import { NotFoundPage } from '@/pages/not-found';
import { OrderDetailsPage } from '@/pages/order-details';
import { SettingsPage } from '@/pages/settings';
import { VehicleDetailsPage } from '@/pages/vehicle-details';
import { VehiclesPage } from '@/pages/vehicles';
import { WorkOrdersPage } from '@/pages/work-orders';
import { routePaths } from '@/shared/config/routes';

import { MainLayout } from '../../layouts/MainLayout/MainLayout';
export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <Navigate to={routePaths.dashboard} replace /> },
      { path: routePaths.dashboard, element: <DashboardPage /> },
      { path: routePaths.workOrders, element: <WorkOrdersPage /> },
      { path: routePaths.newWorkOrder, element: <NewWorkOrderPage /> },
      { path: routePaths.orderDetails, element: <OrderDetailsPage /> },
      { path: routePaths.customers, element: <CustomersPage /> },
      { path: routePaths.customerDetails, element: <CustomerDetailsPage /> },
      { path: routePaths.vehicles, element: <VehiclesPage /> },
      { path: routePaths.vehicleDetails, element: <VehicleDetailsPage /> },
      { path: routePaths.employees, element: <EmployeesPage /> },
      { path: routePaths.employeeDetails, element: <EmployeeDetailsPage /> },
      { path: routePaths.settings, element: <SettingsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
