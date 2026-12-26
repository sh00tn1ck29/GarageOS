import './ManageWorkOrderDialog.scss';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import type { WorkOrderDetails } from '@/entities/work-order';
import { formatMoney, validPrice, workOrderKey } from '@/entities/work-order';
import type { Enums } from '@/shared/api/database.types';
import { getSupabase, requiredValue } from '@/shared/api/supabase';
import { useWorkspace } from '@/shared/model/workspace';
import { Dialog } from '@/shared/ui/dialog';
import { FormField } from '@/shared/ui/form-field';

type Payment = {
  amount: number;
  method: Enums<'payment_method'>;
  reference: string;
};

export function RegisterPaymentDialog({
  order,
  onClose,
}: {
  order: WorkOrderDetails;
  onClose: () => void;
}) {
  const workspace = useWorkspace();
  const client = useQueryClient();
  const balance = requiredValue(order.balanceDue);
  // Repeat a failed request with the same key even after a lost response.
  const [key] = useState(() => crypto.randomUUID());
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Payment>({
    defaultValues: { amount: balance, method: 'cash', reference: '' },
  });
  const { mutate, error, isPending } = useMutation({
    mutationFn: async (payment: Payment) => {
      const { error } = await getSupabase().rpc('register_payment', {
        p_workshop_id: requiredValue(workspace).id,
        p_order_id: order.id,
        p_amount: payment.amount,
        p_method: payment.method,
        p_reference: payment.reference.trim() || undefined,
        p_idempotency_key: key,
      });
      if (error?.code === '22023') throw new Error(error.message);
      if (error?.code === '42501')
        throw new Error('You cannot record payments.');
      if (error?.code === '23505')
        throw new Error(
          'A different payment was recorded. Close this dialog and check the balance.',
        );
      if (error)
        throw new Error(
          'Payment could not be confirmed. Retry with the same details.',
        );
    },
    onSettled: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: workOrderKey(order.id) }),
        client.invalidateQueries({ queryKey: ['dashboard'] }),
      ]);
    },
  });

  return (
    <Dialog
      id="register-payment"
      title="Record Payment"
      description={`#${order.orderNumber ?? order.id} · Balance due ${formatMoney(balance)}`}
      busy={isPending}
      onClose={onClose}
    >
      <form
        className="manage-order"
        noValidate
        onSubmit={handleSubmit((values) => {
          if (!isPending) mutate(values, { onSuccess: onClose });
        })}
      >
        <fieldset
          className="manage-order__fields manage-order__editor"
          disabled={isPending}
        >
          <FormField
            id="payment-amount"
            label="Amount received (PLN)"
            type="number"
            step="0.01"
            min={0.01}
            max={balance}
            required
            {...register('amount', {
              valueAsNumber: true,
              validate: (amount) =>
                (validPrice(amount) &&
                  amount > 0 &&
                  amount <= balance &&
                  amount <= 9999999999.99) ||
                'Enter a positive amount up to the balance with at most two decimals.',
            })}
            error={errors.amount?.message}
          />
          <div className="form-field">
            <label htmlFor="payment-method">Payment method</label>
            <select id="payment-method" {...register('method')}>
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="bank_transfer">Bank transfer</option>
              <option value="other">Other</option>
            </select>
          </div>
          <FormField
            label="Reference (optional)"
            id="payment-reference"
            {...register('reference')}
          />
          <p>
            Record a full or partial payment already received. This does not
            charge the customer.
          </p>
        </fieldset>
        {error && (
          <p className="manage-order__error" role="alert">
            {error.message}
          </p>
        )}
        <div className="manage-order__actions">
          <button type="button" disabled={isPending} onClick={onClose}>
            Cancel
          </button>
          <button
            className="manage-order__save"
            type="submit"
            disabled={isPending}
          >
            {isPending ? 'Saving…' : 'Record Payment'}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
