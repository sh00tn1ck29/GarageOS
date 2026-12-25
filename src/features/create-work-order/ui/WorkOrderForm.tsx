import './WorkOrderForm.scss';

import { useId, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link } from 'react-router';

import type { Vehicle } from '@/entities/vehicle';
import { vehicleName } from '@/entities/vehicle';
import { routePaths } from '@/shared/config/routes';
import { FormField } from '@/shared/ui/form-field';
import { Icon } from '@/shared/ui/icon';

import type { WorkOrderFormValues } from '../model/types';
import { initialValues, workOrderResolver } from '../model/validation';
import { WorkOrderOverview } from './WorkOrderOverview';

type WorkOrderFormProps = {
  vehicles?: Vehicle[];
  defaults?: Partial<WorkOrderFormValues>;
  onSubmit?: (values: WorkOrderFormValues) => void;
  onCancel?: () => void;
};

export function WorkOrderForm({
  vehicles,
  defaults,
  onSubmit,
  onCancel,
}: WorkOrderFormProps) {
  const id = useId();
  const single = vehicles?.length === 1 ? vehicles[0] : undefined;
  function vehicleValues(vehicle?: Vehicle) {
    return {
      make: vehicle?.make ?? '',
      model: vehicle?.model ?? '',
      registration: vehicle?.registration ?? '',
      vin: vehicle?.vin ?? '',
      mileage: vehicle ? String(vehicle.mileage) : '',
    };
  }
  const {
    register,
    setValue,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<WorkOrderFormValues>({
    defaultValues: { ...initialValues, ...vehicleValues(single), ...defaults },
    resolver: workOrderResolver,
  });
  const scheduledDate = useWatch({ control, name: 'scheduledDate' });
  const [checked, setChecked] = useState(false);

  function submit(values: WorkOrderFormValues) {
    onSubmit?.(values);
    setChecked(true);
  }

  function input(name: keyof WorkOrderFormValues) {
    return {
      ...register(name, name === 'scheduledDate' ? { deps: 'dueDate' } : {}),
      id: id + '-' + name,
      error: errors[name]?.message,
    };
  }

  return (
    <form
      className="work-order-form"
      onSubmit={handleSubmit(submit)}
      onChange={() => setChecked(false)}
      noValidate
    >
      <div className="work-order-form__sections">
        <section
          className="work-order-form__section"
          aria-labelledby={id + '-customer'}
        >
          <div className="work-order-form__section-heading">
            <span className="work-order-form__section-icon">
              <Icon name="users" />
            </span>
            <div>
              <h2 id={id + '-customer'}>Customer details</h2>
              <p>Contact information for this work order.</p>
            </div>
          </div>
          <div className="work-order-form__fields">
            <FormField
              {...input('customerName')}
              label="Full name"
              autoComplete="name"
              maxLength={120}
              required
            />
            <FormField
              {...input('phone')}
              label="Phone number"
              type="tel"
              autoComplete="tel"
              maxLength={25}
              required
            />
            <FormField
              {...input('email')}
              label="Email address"
              type="email"
              autoComplete="email"
              maxLength={254}
            />
          </div>
        </section>

        <section
          className="work-order-form__section"
          aria-labelledby={id + '-vehicle'}
        >
          <div className="work-order-form__section-heading">
            <span className="work-order-form__section-icon">
              <Icon name="car" />
            </span>
            <div>
              <h2 id={id + '-vehicle'}>Vehicle details</h2>
              <p>Identify the vehicle and its current mileage.</p>
            </div>
          </div>
          <div className="work-order-form__fields">
            {vehicles && vehicles.length > 0 && (
              <div className="form-field work-order-form__wide">
                <label htmlFor={id + '-registered'}>Registered vehicle</label>
                <select
                  id={id + '-registered'}
                  defaultValue={single?.id ?? ''}
                  onChange={(event) => {
                    const selected = vehicles.find(
                      (vehicle) => vehicle.id === event.target.value,
                    );
                    const values = vehicleValues(selected);
                    for (const key of Object.keys(
                      values,
                    ) as (keyof typeof values)[])
                      setValue(key, values[key], {
                        shouldDirty: true,
                        shouldValidate: Boolean(errors[key]),
                      });
                  }}
                >
                  <option value="">Enter vehicle details manually</option>
                  {vehicles.map((row) => (
                    <option key={row.id} value={row.id}>
                      {vehicleName(row)} · {row.registration}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <FormField
              {...input('make')}
              label="Make"
              autoComplete="off"
              maxLength={60}
              required
            />
            <FormField
              {...input('model')}
              label="Model"
              autoComplete="off"
              maxLength={80}
              required
            />
            <FormField
              {...input('registration')}
              label="Registration number"
              autoComplete="off"
              maxLength={20}
              required
            />
            <FormField
              {...input('vin')}
              label="VIN"
              autoComplete="off"
              maxLength={17}
            />
            <FormField
              {...input('mileage')}
              label="Mileage (km)"
              inputMode="numeric"
              autoComplete="off"
              maxLength={10}
            />
          </div>
        </section>

        <section
          className="work-order-form__section"
          aria-labelledby={id + '-service'}
        >
          <div className="work-order-form__section-heading">
            <span className="work-order-form__section-icon">
              <Icon name="clipboard" />
            </span>
            <div>
              <h2 id={id + '-service'}>Work order details</h2>
              <p>Describe the request and plan the work.</p>
            </div>
          </div>
          <div className="work-order-form__fields">
            <div className="work-order-form__wide">
              <FormField
                {...input('title')}
                label="Service title"
                maxLength={160}
                required
              />
            </div>
            <div className="form-field work-order-form__wide">
              <label htmlFor={id + '-description'}>
                Description <span aria-hidden="true">*</span>
              </label>
              <textarea
                id={id + '-description'}
                {...register('description')}
                rows={4}
                maxLength={4000}
                required
                aria-invalid={Boolean(errors.description)}
                aria-describedby={
                  errors.description ? id + '-description-error' : undefined
                }
                placeholder="Describe the issue, requested repairs or customer concerns."
              />
              {errors.description && (
                <p className="form-field__error" id={id + '-description-error'}>
                  {errors.description.message}
                </p>
              )}
            </div>
            <div className="form-field">
              <label htmlFor={id + '-priority'}>Priority</label>
              <select id={id + '-priority'} {...register('priority')}>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <FormField
              {...input('assignedTo')}
              label="Assigned technician"
              placeholder="Leave unassigned"
              maxLength={120}
              autoComplete="off"
            />
            <FormField
              {...input('scheduledDate')}
              label="Scheduled date"
              type="date"
            />
            <FormField
              {...input('dueDate')}
              label="Due date"
              type="date"
              min={scheduledDate || undefined}
            />
          </div>
        </section>

        <section
          className="work-order-form__section"
          aria-labelledby={id + '-notes'}
        >
          <div className="work-order-form__section-heading">
            <span className="work-order-form__section-icon">
              <Icon name="clipboard" />
            </span>
            <div>
              <h2 id={id + '-notes'}>Internal notes</h2>
              <p>Additional details for the workshop team.</p>
            </div>
          </div>
          <div className="form-field">
            <label htmlFor={id + '-notes-input'}>
              Notes <span className="form-field__optional">(optional)</span>
            </label>
            <textarea
              id={id + '-notes-input'}
              {...register('notes')}
              rows={3}
              maxLength={4000}
              placeholder="Add any additional instructions."
            />
          </div>
        </section>
      </div>

      <WorkOrderOverview control={control} />

      <div className="work-order-form__footer">
        <div className="work-order-form__feedback" aria-live="polite">
          {Object.keys(errors).length > 0 && (
            <p className="work-order-form__error-message" role="alert">
              Please correct the highlighted fields.
            </p>
          )}
          {checked && (
            <p className="work-order-form__success">
              <Icon name="circleCheck" />
              {onSubmit
                ? 'Details checked.'
                : 'Details checked. This order has not been saved.'}
            </p>
          )}
        </div>
        <div className="work-order-form__buttons">
          {onCancel ? (
            <button
              className="work-order-form__cancel"
              type="button"
              onClick={onCancel}
            >
              Cancel
            </button>
          ) : (
            <Link
              className="work-order-form__cancel"
              to={routePaths.workOrders}
            >
              Cancel
            </Link>
          )}
          <button className="work-order-form__submit" type="submit">
            <Icon name="circleCheck" />
            Check details
          </button>
        </div>
      </div>
    </form>
  );
}
