import './WorkOrderForm.scss';

import { useId, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link } from 'react-router';

import { routePaths } from '@/shared/config/routes';
import { Icon } from '@/shared/ui/icon';

import type { WorkOrderFormValues } from '../model/types';
import { initialValues, workOrderResolver } from '../model/validation';
import { FormField } from './FormField';
import { WorkOrderOverview } from './WorkOrderOverview';

type WorkOrderFormProps = {
  onSubmit?: (values: WorkOrderFormValues) => void;
  onCancel?: () => void;
};

export function WorkOrderForm({ onSubmit, onCancel }: WorkOrderFormProps) {
  const id = useId();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<WorkOrderFormValues>({
    defaultValues: initialValues,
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
            <div className="work-order-form__field work-order-form__wide">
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
                <p
                  className="work-order-form__field-error"
                  id={id + '-description-error'}
                >
                  {errors.description.message}
                </p>
              )}
            </div>
            <div className="work-order-form__field">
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
          <div className="work-order-form__field">
            <label htmlFor={id + '-notes-input'}>
              Notes{' '}
              <span className="work-order-form__optional">(optional)</span>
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
