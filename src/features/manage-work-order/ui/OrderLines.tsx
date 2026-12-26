import type { UseFormReturn } from 'react-hook-form';
import { useFieldArray, useWatch } from 'react-hook-form';

import {
  formatMoney,
  lineTotal,
  orderCosts,
  validPrice,
} from '@/entities/work-order';
import { useWorkspace } from '@/shared/model/workspace';
import { FormField } from '@/shared/ui/form-field';
import { Icon } from '@/shared/ui/icon';

import type { EditOrderValues } from '../model/form';
import { emptyLine } from '../model/form';

type LinesProps = {
  form: UseFormReturn<EditOrderValues>;
  name: 'services' | 'parts';
};

export function LineFields({
  form,
  name,
  index,
}: { index: number } & LinesProps) {
  const workspace = useWorkspace();
  const {
    control,
    register,
    formState: { errors },
  } = form;
  const path = `${name}.${index}` as const;
  const line = useWatch({ control, name: path });
  const error = errors[name]?.[index];
  const subtotal = line && lineTotal(line);

  return (
    <div className="manage-order__line">
      <FormField
        id={path + '-name'}
        label={name === 'parts' ? 'Part Name' : 'Service Name'}
        required
        maxLength={workspace ? 160 : 120}
        {...register(`${path}.name`, {
          validate: (value) => Boolean(value.trim()) || 'Enter a name.',
        })}
        error={error?.name?.message}
      />
      <FormField
        id={path + '-quantity'}
        label="Quantity"
        type="number"
        min={1}
        max={workspace ? 2_147_483_647 : undefined}
        required
        {...register(`${path}.quantity`, {
          valueAsNumber: true,
          max: workspace
            ? {
                value: 2_147_483_647,
                message: 'Maximum quantity is 2,147,483,647.',
              }
            : undefined,
          validate: (value) =>
            (Number.isSafeInteger(value) && value > 0) ||
            'Enter a positive whole number.',
        })}
        error={error?.quantity?.message}
      />
      <FormField
        id={path + '-price'}
        label="Unit Price (PLN)"
        type="number"
        min={0}
        max={workspace ? 9_999_999_999.99 : undefined}
        step="0.01"
        required
        {...register(`${path}.unitPrice`, {
          valueAsNumber: true,
          max: workspace
            ? {
                value: 9_999_999_999.99,
                message: 'Price must be below 10,000,000,000 PLN.',
              }
            : undefined,
          validate: (value) =>
            validPrice(value) ||
            'Enter a non-negative price with up to two decimals.',
        })}
        error={error?.unitPrice?.message}
      />
      <div>
        Subtotal{' '}
        <strong>{validPrice(subtotal) ? formatMoney(subtotal) : '—'}</strong>
      </div>
    </div>
  );
}

export function OrderLines({ form, name }: LinesProps) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name,
  });
  const isParts = name === 'parts';
  return (
    <div className="manage-order__lines">
      <div className="manage-order__line-heading">
        <h3>{isParts ? 'Spare Parts' : 'Service Items'}</h3>
        <button type="button" onClick={() => append(emptyLine())}>
          <Icon name="plus" />
          {isParts ? 'Add Part' : 'Add Service Item'}
        </button>
      </div>
      {fields.map((field, index) => (
        <div className="manage-order__item" key={field.id}>
          <LineFields name={name} form={form} index={index} />
          <button
            type="button"
            aria-label={`Remove ${isParts ? 'part' : 'service item'} ${index + 1}`}
            onClick={() => remove(index)}
          >
            <Icon name="close" />
          </button>
        </div>
      ))}
      {!fields.length && <p>No {isParts ? 'parts' : 'service items'} added.</p>}
    </div>
  );
}

export function Estimate({ form }: { form: UseFormReturn<EditOrderValues> }) {
  const [services, parts] = useWatch({
    control: form.control,
    name: ['services', 'parts'],
  });
  const costs = orderCosts(services, parts);
  const price = (value: number) =>
    validPrice(value) ? formatMoney(value) : '—';
  return (
    <div className="manage-order__estimate" aria-live="polite">
      <span>
        Labor Cost <strong>{price(costs.labor)}</strong>
      </span>
      <span>
        Parts Cost <strong>{price(costs.parts)}</strong>
      </span>
      <span>
        Total Estimated Cost <strong>{price(costs.total)}</strong>
      </span>
    </div>
  );
}
