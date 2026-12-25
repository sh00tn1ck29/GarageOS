import { routePaths } from '@/shared/config/routes';
import type { IconName } from '@/shared/ui/icon';

type NavigationItem = {
  label: string;
  to: string;
  icon: IconName;
  end?: boolean;
};

type NavigationGroup = {
  label: string;
  items: NavigationItem[];
};

export const navigationGroups: NavigationGroup[] = [
  {
    label: 'Workspace',
    items: [
      { label: 'Dashboard', to: routePaths.dashboard, icon: 'grid', end: true },
      { label: 'Work Orders', to: routePaths.workOrders, icon: 'clipboard' },
      { label: 'Vehicles', to: routePaths.vehicles, icon: 'car' },
      { label: 'Customers', to: routePaths.customers, icon: 'users' },
    ],
  },
  {
    label: 'Management',
    items: [
      { label: 'Employees', to: routePaths.employees, icon: 'users' },
      { label: 'Settings', to: routePaths.settings, icon: 'settings' },
    ],
  },
];
