export const workOrderStatuses = [
  { key: 'inProgress', label: 'In Progress', fill: 'var(--color-progress)' },
  { key: 'completed', label: 'Completed', fill: 'var(--color-success)' },
  { key: 'scheduled', label: 'Scheduled', fill: 'var(--color-info)' },
  {
    key: 'awaitingParts',
    label: 'Awaiting Parts',
    fill: 'var(--color-warning)',
  },
  { key: 'pending', label: 'Pending', fill: 'var(--color-text-muted)' },
  { key: 'qualityCheck', label: 'Quality Check', fill: 'var(--color-info)' },
  { key: 'cancelled', label: 'Cancelled', fill: 'var(--color-error)' },
  { key: 'draft', label: 'Draft', fill: 'var(--color-text-muted)' },
] as const;

export type WorkOrderStatusKey = (typeof workOrderStatuses)[number]['key'];

export function isActiveOrder(status: WorkOrderStatusKey) {
  return status !== 'draft' && status !== 'cancelled' && status !== 'completed';
}

export function getWorkOrderStatus(key: WorkOrderStatusKey) {
  return workOrderStatuses.find((status) => status.key === key);
}
