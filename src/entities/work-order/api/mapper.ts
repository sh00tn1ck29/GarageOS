import type { Enums, Json, Tables } from '@/shared/api/database.types';
import { requiredValue } from '@/shared/api/supabase';

import type { WorkOrderStatusKey } from '../model/statuses';
import type { WorkOrderDetails, WorkOrderListItem } from '../model/types';

type OrderStatus = Enums<'work_order_status'>;

export function fromOrderStatus(value: OrderStatus): WorkOrderStatusKey {
  if (value === 'in_progress') return 'inProgress';
  if (value === 'awaiting_parts') return 'awaitingParts';
  if (value === 'quality_check') return 'qualityCheck';
  return value;
}

export function toOrderStatus(value: WorkOrderStatusKey): OrderStatus {
  if (value === 'inProgress') return 'in_progress';
  if (value === 'awaitingParts') return 'awaiting_parts';
  if (value === 'qualityCheck') return 'quality_check';
  return value;
}

export const orderListColumns =
  'id,order_number,customer,vehicle,registration,service,mechanic,mechanic_id,status,start_date,deadline,total_cost';

type ListRow = Pick<
  Tables<'work_order_list'>,
  | 'id'
  | 'order_number'
  | 'customer'
  | 'vehicle'
  | 'registration'
  | 'service'
  | 'mechanic'
  | 'mechanic_id'
  | 'status'
  | 'start_date'
  | 'deadline'
  | 'total_cost'
>;

export function orderListItem(row: ListRow): WorkOrderListItem {
  return {
    id: requiredValue(row.id),
    orderNumber: requiredValue(row.order_number),
    customer: requiredValue(row.customer),
    vehicle: requiredValue(row.vehicle),
    registration: requiredValue(row.registration),
    service: requiredValue(row.service),
    status: fromOrderStatus(requiredValue(row.status)),
    startDate: requiredValue(row.start_date),
    deadline: row.deadline,
    mechanic: row.mechanic,
    mechanicId: row.mechanic_id,
    totalCost: requiredValue(row.total_cost),
  };
}

type Line = Pick<
  Tables<'work_order_items'>,
  'name' | 'quantity' | 'unit_price'
>;
type DetailsRow = Tables<'work_order_list'> & {
  can_edit_items: boolean;
  services: Line[];
  parts: Line[];
  timeline: { status: OrderStatus; date: string }[];
  notes: { text: string; date: string }[];
  paid_amount?: number;
  balance_due?: number;
  payment_date?: string | null;
};

function mapLine({ name, quantity, unit_price }: Line) {
  return { name, quantity, unitPrice: unit_price };
}

export function orderDetails(data: Json): WorkOrderDetails {
  // get_work_order_details aggregates rows into a single jsonb result.
  const row = data as DetailsRow;
  return {
    ...orderListItem(row),
    version: requiredValue(row.version),
    canEditItems: row.can_edit_items,
    customerId: requiredValue(row.customer_id),
    vehicleId: requiredValue(row.vehicle_id),
    mileageAtIntakeKm: row.mileage_at_intake_km,
    phone: requiredValue(row.phone),
    priority: requiredValue(row.priority),
    description: requiredValue(row.description),
    completedOn: row.completed_on,
    paymentDate: row.payment_date ?? null,
    paidAmount: row.paid_amount,
    balanceDue: row.balance_due,
    services: row.services.map(mapLine),
    parts: row.parts.map(mapLine),
    timeline: row.timeline.map(({ status, date }) => ({
      status: fromOrderStatus(status),
      date,
    })),
    notes: row.notes.map(({ text, date }) => ({ text, date })),
  };
}
