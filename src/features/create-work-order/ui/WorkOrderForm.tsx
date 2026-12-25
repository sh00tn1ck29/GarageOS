import './WorkOrderForm.scss';

import type { ChangeEvent, SubmitEvent } from 'react';
import { useId, useRef, useState } from 'react';
import { Link } from 'react-router';

import { routePaths } from '@/shared/config/routes';
import { Icon } from '@/shared/ui/icon';

import type { WorkOrderFormErrors, WorkOrderFormValues } from '../model/types';
import { initialValues, validateWorkOrder } from '../model/validation';
import { FormField } from './FormField';

type WorkOrderFormProps = { onSubmit?: (values: WorkOrderFormValues) => void };

export function WorkOrderForm({ onSubmit }: WorkOrderFormProps) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<WorkOrderFormValues>(initialValues);
  const [errors, setErrors] = useState<WorkOrderFormErrors>({});
  const [checked, setChecked] = useState(false);

  function update(
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setChecked(false);
  }

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateWorkOrder(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setChecked(false);
      const field = Object.keys(nextErrors)[0];
      formRef.current
        ?.querySelector<HTMLElement>('[name="' + field + '"]')
        ?.focus();
      return;
    }
    const normalized = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [key, value.trim()]),
    ) as WorkOrderFormValues;
    normalized.registration = normalized.registration.toUpperCase();
    normalized.vin = normalized.vin.toUpperCase();
    onSubmit?.(normalized);
    setChecked(true);
  }

  function input(name: keyof WorkOrderFormValues) {
    return {
      id: id + '-' + name,
      name,
      value: values[name],
      onChange: update,
      error: errors[name],
    };
  }

  return (
    <form
      className="work-order-form"
      ref={formRef}
      onSubmit={submit}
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
                name="description"
                value={values.description}
                onChange={update}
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
                  {errors.description}
                </p>
              )}
            </div>
            <div className="work-order-form__field">
              <label htmlFor={id + '-priority'}>Priority</label>
              <select
                id={id + '-priority'}
                name="priority"
                value={values.priority}
                onChange={update}
              >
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
              min={values.scheduledDate || undefined}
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
              name="notes"
              value={values.notes}
              onChange={update}
              rows={3}
              maxLength={4000}
              placeholder="Add any additional instructions."
            />
          </div>
        </section>
      </div>

      <aside className="work-order-form__aside" aria-label="Order overview">
        <div className="work-order-form__overview">
          <h2>Order overview</h2>
          <p className="work-order-form__overview-description">
            Review the details as you complete the form.
          </p>
          <dl className="work-order-form__summary">
            <div>
              <dt>Customer</dt>
              <dd>{values.customerName.trim() || 'Not specified'}</dd>
            </div>
            <div>
              <dt>Vehicle</dt>
              <dd>
                {[values.make.trim(), values.model.trim()]
                  .filter(Boolean)
                  .join(' ') || 'Not specified'}
              </dd>
            </div>
            <div>
              <dt>Registration</dt>
              <dd>
                {values.registration.trim().toUpperCase() || 'Not specified'}
              </dd>
            </div>
            <div>
              <dt>Priority</dt>
              <dd
                className={
                  'work-order-form__priority work-order-form__priority--' +
                  values.priority
                }
              >
                {values.priority}
              </dd>
            </div>
            <div>
              <dt>Technician</dt>
              <dd>{values.assignedTo.trim() || 'Unassigned'}</dd>
            </div>
            <div>
              <dt>Scheduled</dt>
              <dd>{values.scheduledDate || 'Not scheduled'}</dd>
            </div>
            <div>
              <dt>Due date</dt>
              <dd>{values.dueDate || 'Not specified'}</dd>
            </div>
          </dl>
          <p className="work-order-form__hint">
            Fields marked with <span aria-hidden="true">*</span> are required.
          </p>
        </div>
      </aside>

      <div className="work-order-form__footer">
        <div className="work-order-form__feedback" aria-live="polite">
          {Object.values(errors).some(Boolean) && (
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
          <Link className="work-order-form__cancel" to={routePaths.workOrders}>
            Cancel
          </Link>
          <button className="work-order-form__submit" type="submit">
            <Icon name="circleCheck" />
            Check details
          </button>
        </div>
      </div>
    </form>
  );
}
