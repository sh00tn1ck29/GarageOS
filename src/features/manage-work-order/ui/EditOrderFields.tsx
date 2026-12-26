import type { UseFormReturn } from 'react-hook-form';

import { EmployeeSelect } from '@/entities/employee';
import { workOrderStatuses } from '@/entities/work-order';
import { useWorkspace } from '@/shared/model/workspace';
import { FormField } from '@/shared/ui/form-field';

import type { EditOrderValues } from '../model/form';
import { Estimate, OrderLines } from './OrderLines';

type EditOrderFieldsProps = {
  form: UseFormReturn<EditOrderValues>;
  mechanic: string | null;
};

export function EditOrderFields({
  form,
  mechanic,
  itemsLocked,
}: EditOrderFieldsProps & { itemsLocked: boolean }) {
  const workspace = useWorkspace();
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
        readOnly={Boolean(workspace && name !== 'service')}
        maxLength={workspace ? 160 : name === 'registration' ? 20 : 120}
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
        <MechanicField form={form} mechanic={mechanic} />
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
          maxLength={workspace ? 4000 : 2000}
          required={Boolean(workspace)}
          aria-invalid={Boolean(errors.description)}
          {...register('description', {
            validate: (value) =>
              !workspace || Boolean(value.trim()) || 'Enter a description.',
          })}
        />
        {errors.description && (
          <p role="alert" className="form-field__error">
            {errors.description.message}
          </p>
        )}
      </div>
      {itemsLocked ? (
        <p>Items are locked because a payment has been recorded.</p>
      ) : (
        <>
          <OrderLines form={form} name="services" />
          <OrderLines form={form} name="parts" />
        </>
      )}
      <Estimate form={form} />
    </div>
  );
}

export function MechanicField({ form, mechanic }: EditOrderFieldsProps) {
  const id = form.formState.defaultValues?.mechanicId;
  return (
    <EmployeeSelect
      id="edit-mechanic"
      label="Assigned mechanic"
      current={id && mechanic ? { id, name: mechanic } : undefined}
      {...form.register('mechanicId')}
    />
  );
}

export function StatusField({ form }: Pick<EditOrderFieldsProps, 'form'>) {
  const current = form.formState.defaultValues?.status;
  const mechanic = useWorkspace()?.role === 'mechanic';
  return (
    <div className="form-field">
      <label htmlFor="order-status">Order status</label>
      <select id="order-status" {...form.register('status')}>
        {workOrderStatuses.map(({ key, label }) => {
          const selectable = mechanic
            ? ['inProgress', 'awaitingParts', 'qualityCheck'].includes(key)
            : key !== 'cancelled' && key !== 'draft';
          return selectable || key === current ? (
            <option
              key={key}
              value={key}
              disabled={!selectable && key !== 'draft'}
            >
              {label}
            </option>
          ) : null;
        })}
      </select>
    </div>
  );
}
