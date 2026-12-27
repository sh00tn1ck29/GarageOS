import './ManageWorkOrderDialog.scss';

import { useState } from 'react';
import { useForm } from 'react-hook-form';

import type {
  WorkOrderDetails,
  WorkOrderListItem,
  WorkOrderUpdate,
} from '@/entities/work-order';
import { useWorkOrder } from '@/entities/work-order';
import { Dialog } from '@/shared/ui/dialog';

import { useUpdateWorkOrder } from '../api/useUpdateWorkOrder';
import type { EditOrderValues, ManageOrderAction } from '../model/form';
import { initialValues, titles, toWorkOrderUpdate } from '../model/form';
import { EditOrderFields, MechanicField, StatusField } from './EditOrderFields';
import { LineFields } from './OrderLines';

type DialogProps = {
  order: WorkOrderListItem;
  action: ManageOrderAction;
  onClose: () => void;
};

export function ManageWorkOrderDialog({ order, action, onClose }: DialogProps) {
  const { data, isLoading, refetch } = useWorkOrder(order.id);
  const { mutate, isPending, error } = useUpdateWorkOrder(order.id);

  return (
    <Dialog
      id="manage-work-order"
      title={titles[action]}
      description={`#${order.orderNumber ?? order.id} · ${order.vehicle} · ${order.registration}`}
      size={action === 'edit' ? 'medium' : 'small'}
      onClose={onClose}
      busy={isPending}
    >
      {data && action === 'cancel' && data.paidAmount ? (
        <p role="alert">You cannot cancel an order with recorded payments.</p>
      ) : data?.canEditItems === false &&
        (action === 'service' || action === 'part') ? (
        <p role="alert">This order no longer allows changes to items.</p>
      ) : data ? (
        <OrderForm
          order={data}
          action={action}
          onClose={onClose}
          pending={isPending}
          error={error?.message}
          onSubmit={(order, changes) =>
            mutate({ order, changes }, { onSuccess: onClose })
          }
        />
      ) : isLoading ? (
        <p role="status">Loading order…</p>
      ) : (
        <p role="alert">
          Unable to load this work order.{' '}
          <button type="button" onClick={() => refetch()}>
            Try again
          </button>
        </p>
      )}
    </Dialog>
  );
}

type OrderFormProps = {
  order: WorkOrderDetails;
  action: ManageOrderAction;
  pending: boolean;
  error?: string;
  onSubmit: (order: WorkOrderDetails, changes: WorkOrderUpdate) => void;
  onClose: () => void;
};

function OrderForm({
  order: initialOrder,
  action,
  pending,
  error,
  onSubmit,
  onClose,
}: OrderFormProps) {
  // Keep the version and items the user actually edited across background refetches.
  const [order] = useState(initialOrder);
  const form = useForm<EditOrderValues>({
    defaultValues: initialValues(order, action),
  });
  const {
    register,
    handleSubmit,
    formState: { isDirty, errors },
  } = form;
  const cancelling = action === 'cancel';
  const confirmation = cancelling || action === 'complete';
  const submitLabel =
    action === 'edit'
      ? 'Save Changes'
      : action === 'status'
        ? 'Update Status'
        : titles[action];

  return (
    <form
      className="manage-order"
      noValidate
      onSubmit={handleSubmit((values) => {
        if (!pending) onSubmit(order, toWorkOrderUpdate(action, values, order));
      })}
    >
      <fieldset disabled={pending} className="manage-order__fields">
        {action === 'edit' && (
          <EditOrderFields
            form={form}
            mechanic={order.mechanic}
            itemsLocked={
              order.canEditItems === false || Boolean(order.paidAmount)
            }
          />
        )}
        {action === 'status' && <StatusField form={form} />}
        {action === 'assign' && (
          <MechanicField form={form} mechanic={order.mechanic} />
        )}
        {(action === 'part' || action === 'service') && (
          <LineFields
            form={form}
            name={action === 'part' ? 'parts' : 'services'}
            index={0}
          />
        )}
        {action === 'note' && (
          <div className="form-field">
            <label htmlFor="order-note">Internal note</label>
            <textarea
              id="order-note"
              rows={5}
              maxLength={order.version == null ? 2000 : 4000}
              required
              aria-invalid={Boolean(errors.note)}
              {...register('note', {
                validate: (value) => Boolean(value.trim()) || 'Enter a note.',
              })}
            />
            {errors.note && (
              <p role="alert" className="form-field__error">
                {errors.note.message}
              </p>
            )}
          </div>
        )}
        {cancelling && (
          <p>
            Cancel this order for <strong>{order.customer}</strong>? It will
            stay in the list with the status <strong>Cancelled</strong>.
          </p>
        )}
        {action === 'complete' && (
          <p>
            Mark this order for <strong>{order.customer}</strong> as completed?
            The payment status will stay the same.
          </p>
        )}
      </fieldset>
      {error && (
        <p className="manage-order__error" role="alert">
          {error}
        </p>
      )}
      <div className="manage-order__actions">
        <button type="button" disabled={pending} onClick={onClose}>
          {cancelling ? 'Keep Order' : 'Cancel'}
        </button>
        <button
          type="submit"
          className={cancelling ? 'manage-order__danger' : 'manage-order__save'}
          disabled={pending || (!confirmation && !isDirty)}
        >
          {pending ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
