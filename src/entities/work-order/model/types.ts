import type { WorkOrderStatusKey } from './statuses';

export type WorkOrderAction = 'edit' | 'status' | 'cancel';

export type WorkOrderSummary = {
  id: string;
  orderNumber?: string;
  vehicle: string;
  customer: string;
  service: string;
  status: WorkOrderStatusKey;
  totalCost: number;
};

export type WorkOrderListItem = WorkOrderSummary & {
  registration: string;
  mechanic: string | null;
  mechanicId: string | null;
  startDate: string;
  deadline: string | null;
};

export type OrderLine = { name: string; quantity: number; unitPrice: number };

export type WorkOrderDetails = WorkOrderListItem & {
  version?: number;
  canEditItems?: boolean;
  customerId: string;
  vehicleId: string;
  mileageAtIntakeKm?: number | null;
  phone: string;
  priority: 'normal' | 'high' | 'urgent';
  description: string;
  completedOn: string | null;
  paymentDate: string | null;
  paidAmount?: number;
  balanceDue?: number;
  services: OrderLine[];
  parts: OrderLine[];
  timeline: { status: WorkOrderStatusKey; date: string }[];
  notes: { text: string; date: string }[];
};

export type WorkOrderUpdate = Partial<
  Pick<
    WorkOrderDetails,
    | 'customer'
    | 'vehicle'
    | 'registration'
    | 'mechanicId'
    | 'service'
    | 'startDate'
    | 'deadline'
    | 'status'
    | 'priority'
    | 'description'
    | 'services'
    | 'parts'
  >
> & { note?: string };
