import type { UseFormReturn } from 'react-hook-form';

import { workOrderStatuses } from '@/entities/work-order';
import { FormField } from '@/shared/ui/form-field';

import type { EditOrderValues } from '../model/form';
import { Estimate, OrderLines } from './OrderLines';

type EditOrderFieldsProps = {
  form: UseFormReturn<EditOrderValues>;
  mechanics: string[];
};

export function EditOrderFields({ form, mechanics }: EditOrderFieldsProps) {
  const {
    register,
    formState: { errors },
  } = form;

  function textField(
    name: 'customer' | 'vehicle' | 'registration' | 'service',
    label: string,
  ) {
    return (
      <FormField
        id={'edit-' + name}
        label={label}
        required
        maxLength={name === 'registration' ? 20 : 120}
        {...register(name, {
          validate: (value) =>
            Boolean(value.trim()) || 'This field is required.',
        })}
        error={errors[name]?.message}
      />
    );
  }

  return (
    <div className="manage-order__editor">
      <div className="manage-order__grid">
        {textField('customer', 'Customer')}
        <MechanicField form={form} mechanics={mechanics} />
        {textField('vehicle', 'Vehicle')}
        {textField('registration', 'Registration')}
        {textField('service', 'Service')}

        <div className="form-field">
          <label htmlFor="edit-priority">Priority</label>
          <select id="edit-priority" {...register('priority')}>
            <option value="normal">Normal</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
        <FormField
          id="edit-start"
          type="date"
          label="Start date"
          required
          {...register('startDate', {
            required: 'Choose a start date.',
            deps: 'deadline',
          })}
          error={errors.startDate?.message}
        />
        <FormField
          id="edit-deadline"
          type="date"
          label="Deadline"
          {...register('deadline', {
            validate: (date, values) =>
              !date ||
              date >= values.startDate ||
              'Deadline cannot be before the start date.',
          })}
          error={errors.deadline?.message}
        />

        <StatusField form={form} />
      </div>
      <div className="form-field">
        <label htmlFor="edit-description">Problem Description</label>
        <textarea
          id="edit-description"
          rows={3}
          maxLength={2000}
          {...register('description')}
        />
      </div>
      <OrderLines form={form} name="services" />
      <OrderLines form={form} name="parts" />
      <Estimate form={form} />
    </div>
  );
}

export function MechanicField({ form, mechanics }: EditOrderFieldsProps) {
  const { register } = form;
  return (
    <div className="form-field">
      <label htmlFor="edit-mechanic">Assigned mechanic</label>
      <select id="edit-mechanic" {...register('mechanic')}>
        <option value="">Unassigned</option>
        {mechanics
          .filter((name) => name !== 'Unassigned')
          .map((name) => (
            <option key={name}>{name}</option>
          ))}
      </select>
    </div>
  );
}

export function StatusField({ form }: Pick<EditOrderFieldsProps, 'form'>) {
  const cancelled = form.formState.defaultValues?.status === 'cancelled';
  return (
    <div className="form-field">
      <label htmlFor="order-status">Order status</label>
      <select id="order-status" {...form.register('status')}>
        {workOrderStatuses.map(({ key, label }) =>
          key !== 'cancelled' || cancelled ? (
            <option key={key} value={key} disabled={key === 'cancelled'}>
              {label}
            </option>
          ) : null,
        )}
      </select>
    </div>
  );
}
