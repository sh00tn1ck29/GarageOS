import type { WorkOrderStatusKey } from '@/entities/work-order';
import { workOrderStatuses } from '@/entities/work-order';

export type WorkOrderStatusCounts = Record<
  Exclude<WorkOrderStatusKey, 'draft'>,
  number
>;

const publishedStatuses = workOrderStatuses.filter(
  (status) => status.key !== 'draft',
);

export type WorkOrderStatusProps = {
  range: { from: string; to: string };
} & (
  | { status: 'empty' }
  | { status: 'loading' }
  | { status: 'error'; onRetry?: () => void }
  | { status: 'ready'; data: WorkOrderStatusCounts }
);

export function getStatusItems(data: WorkOrderStatusCounts) {
  return publishedStatuses.map((status) => {
    const count = data[status.key];
    return {
      ...status,
      count: Number.isSafeInteger(count) && count > 0 ? count : 0,
    };
  });
}
