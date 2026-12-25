import type {
  OrderLine,
  WorkOrderAction,
  WorkOrderDetails,
  WorkOrderUpdate,
} from '@/entities/work-order';

export type ManageOrderAction =
  WorkOrderAction | 'assign' | 'note' | 'service' | 'part' | 'complete';

export const titles = {
  edit: 'Edit Order',
  status: 'Change Status',
  cancel: 'Cancel Order',
  assign: 'Assign Mechanic',
  service: 'Add Service Item',
  part: 'Add Part',
  note: 'Add Note',
  complete: 'Complete Order',
};

export const emptyLine = (): OrderLine => ({
  name: '',
  quantity: 1,
  unitPrice: 0,
});

export function initialValues(
  order: WorkOrderDetails,
  action: ManageOrderAction,
) {
  return {
    customer: order.customer,
    vehicle: order.vehicle,
    registration: order.registration,
    service: order.service,
    mechanic: order.mechanic ?? '',
    startDate: order.startDate,
    deadline: order.deadline ?? '',
    status: order.status,
    priority: order.priority,
    description: order.description,
    services: action === 'service' ? [emptyLine()] : order.services,
    parts: action === 'part' ? [emptyLine()] : order.parts,
    note: '',
  };
}

export type EditOrderValues = ReturnType<typeof initialValues>;

function cleanLines(lines: OrderLine[]) {
  return lines.map((line) => ({ ...line, name: line.name.trim() }));
}

export function toWorkOrderUpdate(
  action: ManageOrderAction,
  values: EditOrderValues,
  order: WorkOrderDetails,
): WorkOrderUpdate {
  const { status, mechanic, services, parts, note, ...details } = values;
  switch (action) {
    case 'cancel':
      return { status: 'cancelled' };
    case 'complete':
      return { status: 'completed' };
    case 'status':
      return { status };
    case 'assign':
      return { mechanic: mechanic || null };
    case 'note':
      return { note: note.trim() };
    case 'service':
      return { services: [...order.services, ...cleanLines(services)] };
    case 'part':
      return { parts: [...order.parts, ...cleanLines(parts)] };
    case 'edit':
      return {
        ...details,
        customer: details.customer.trim(),
        vehicle: details.vehicle.trim(),
        registration: details.registration.trim().toUpperCase(),
        service: details.service.trim(),
        description: details.description.trim(),
        mechanic: mechanic || null,
        deadline: details.deadline || null,
        status,
        services: cleanLines(services),
        parts: cleanLines(parts),
      };
  }
}
