import { routePaths } from '@/shared/config/routes';

export const headerPages = [
  { path: routePaths.dashboard, title: 'Dashboard', group: 'Workspace' },
  { path: routePaths.workOrders, title: 'Work Orders', group: 'Workspace' },
  {
    path: routePaths.newWorkOrder,
    title: 'New Work Order',
    group: 'Workspace',
    parent: routePaths.workOrders,
  },
  {
    path: routePaths.orderDetails,
    title: 'Work Order Details',
    group: 'Workspace',
    parent: routePaths.workOrders,
  },
  { path: routePaths.vehicles, title: 'Vehicles', group: 'Workspace' },
  {
    path: routePaths.vehicleDetails,
    title: 'Vehicle Details',
    group: 'Workspace',
    parent: routePaths.vehicles,
  },
  { path: routePaths.customers, title: 'Customers', group: 'Workspace' },
  {
    path: routePaths.customerDetails,
    title: 'Customer Details',
    group: 'Workspace',
    parent: routePaths.customers,
  },
  { path: routePaths.employees, title: 'Employees', group: 'Management' },
  {
    path: routePaths.employeeDetails,
    title: 'Employee Details',
    group: 'Management',
    parent: routePaths.employees,
  },
  { path: routePaths.settings, title: 'Settings', group: 'Management' },
];
