import './WorkOrderForm.scss';

import { useId, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { generatePath, Link, useNavigate } from 'react-router';

import type { Customer } from '@/entities/customer';
import { useCustomers } from '@/entities/customer';
import { EmployeeSelect } from '@/entities/employee';
import type { Vehicle } from '@/entities/vehicle';
import { useVehicles, vehicleName } from '@/entities/vehicle';
import { routePaths } from '@/shared/config/routes';
import { useCanManage, useWorkspace } from '@/shared/model/workspace';
import { FormField } from '@/shared/ui/form-field';
import { Icon } from '@/shared/ui/icon';

import { useCreateWorkOrder } from '../api/useCreateWorkOrder';
import type { WorkOrderFormValues } from '../model/types';
import { initialValues, workOrderResolver } from '../model/validation';
import { CustomerFields, VehicleFields } from './DirectoryFields';
import { WorkOrderOverview } from './WorkOrderOverview';

type WorkOrderFormProps = {
  customerId?: string;
  vehicleId?: string;
  addCustomer?: (select: (row: Customer) => void) => void;
  addVehicle?: (ownerId: string, select: (row: Vehicle) => void) => void;
  vehicles?: Vehicle[];
  defaults?: Partial<WorkOrderFormValues>;
  onSubmit?: (values: WorkOrderFormValues) => void;
  onCancel?: () => void;
};

type Directory = {
  workshopId: string;
  customers: Customer[];
  vehicles: Vehicle[];
};

export function WorkOrderForm(props: WorkOrderFormProps) {
  const workspace = useWorkspace();
  const allowed = useCanManage();
  if (!allowed)
    return (
      <p role="alert" className="record-message">
        Only workshop managers and owners can create orders.
      </p>
    );
  return workspace ? (
    <DirectoryOrderForm {...props} workshopId={workspace.id} />
  ) : (
    <OrderEditor {...props} />
  );
}

function DirectoryOrderForm({
  workshopId,
  ...props
}: WorkOrderFormProps & { workshopId: string }) {
  const customers = useCustomers();
  const vehicles = useVehicles();
  if (!customers.data || !vehicles.data) {
    if (customers.isError || vehicles.isError) {
      return (
        <div role="alert" className="record-message">
          Unable to load customers and vehicles.
          <button
            type="button"
            className="record-button"
            onClick={() => {
              if (customers.isError) void customers.refetch();
              if (vehicles.isError) void vehicles.refetch();
            }}
          >
            Try again
          </button>
        </div>
      );
    }
    return (
      <p className="record-message" role="status">
        Loading customers and vehicles…
      </p>
    );
  }
  return (
    <OrderEditor
      {...props}
      directory={{
        workshopId,
        customers: customers.data,
        vehicles: vehicles.data.filter((row) => row.status !== 'archived'),
      }}
    />
  );
}

function OrderEditor({
  directory,
  customerId,
  vehicleId,
  addCustomer,
  addVehicle,
  vehicles,
  defaults,
  onSubmit,
  onCancel,
}: WorkOrderFormProps & { directory?: Directory }) {
  const id = useId();
  const navigate = useNavigate();
  const create = useCreateWorkOrder();
  const submitting = create.isPending || create.isSuccess;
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
  const initialCars =
    directory?.vehicles.filter((row) => row.ownerId === customerId) ?? [];
  const initialCar = vehicleId
    ? initialCars.find((row) => row.id === vehicleId)
    : initialCars.length === 1
      ? initialCars[0]
      : undefined;
  const {
    register,
    setValue,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<WorkOrderFormValues, boolean>({
    defaultValues: directory
      ? {
          ...initialValues,
          customerId: customerId ?? '',
          vehicleId: initialCar?.id ?? '',
          mileage: initialCar ? String(initialCar.mileage) : '',
        }
      : { ...initialValues, ...vehicleValues(single), ...defaults },
    resolver: workOrderResolver,
    context: Boolean(directory),
  });
  const [ownerId, carId] = useWatch({
    control,
    name: ['customerId', 'vehicleId'],
  });
  const customer = directory?.customers.find((row) => row.id === ownerId);
  const cars =
    directory?.vehicles.filter((row) => row.ownerId === ownerId) ?? [];
  const car = cars.find((row) => row.id === carId);
  const scheduledDate = useWatch({ control, name: 'scheduledDate' });
  const [checked, setChecked] = useState(false);

  function chooseVehicle(row?: Vehicle) {
    setValue('vehicleId', row?.id ?? '', {
      shouldValidate: Boolean(errors.vehicleId),
    });
    setValue('mileage', row ? String(row.mileage) : '', {
      shouldValidate: Boolean(errors.mileage),
    });
    if (create.isError) create.reset();
  }
  function chooseCustomer(row?: Customer) {
    setValue('customerId', row?.id ?? '', {
      shouldValidate: Boolean(errors.customerId),
    });
    const available = directory?.vehicles.filter((v) => v.ownerId === row?.id);
    chooseVehicle(available?.length === 1 ? available[0] : undefined);
  }

  function submit(values: WorkOrderFormValues) {
    if (directory) {
      if (submitting || !customer || !car) return;
      create.mutate(
        { workshopId: directory.workshopId, values },
        {
          onSuccess: (orderId) => {
            void navigate(
              generatePath(routePaths.orderDetails, { id: orderId }),
            );
          },
        },
      );
      return;
    }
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
      aria-busy={submitting}
      onChange={() => {
        setChecked(false);
        if (create.isError) create.reset();
      }}
      noValidate
    >
      <fieldset className="work-order-form__sections" disabled={submitting}>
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
              <p>
                {directory
                  ? 'Choose a customer from the workshop directory.'
                  : 'Contact information for this work order.'}
              </p>
            </div>
          </div>
          <div className="work-order-form__fields">
            {directory ? (
              <CustomerFields
                id={id}
                control={control}
                rows={directory.customers}
                current={customer}
                locked={Boolean(customerId)}
                choose={chooseCustomer}
                add={
                  addCustomer ? () => addCustomer(chooseCustomer) : undefined
                }
              />
            ) : (
              <>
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
              </>
            )}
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
            {directory ? (
              <VehicleFields
                id={id}
                control={control}
                rows={cars}
                onLeave={onCancel}
                current={car}
                locked={Boolean(vehicleId)}
                customer={customer}
                choose={chooseVehicle}
                add={
                  customer && addVehicle
                    ? () => addVehicle(customer.id, chooseVehicle)
                    : undefined
                }
              />
            ) : (
              <>
                {vehicles && vehicles.length > 0 && (
                  <div className="form-field work-order-form__wide">
                    <label htmlFor={id + '-registered'}>
                      Registered vehicle
                    </label>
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
              </>
            )}
            <FormField
              {...input('mileage')}
              label="Mileage (km)"
              disabled={Boolean(directory && !car)}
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
            <EmployeeSelect
              id={id + '-assignedTo'}
              label="Assigned technician"
              {...register('assignedTo')}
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
      </fieldset>

      <WorkOrderOverview control={control} customer={customer} vehicle={car} />

      <div className="work-order-form__footer">
        <div className="work-order-form__feedback" aria-live="polite">
          {create.isError && (
            <p role="alert" className="work-order-form__error-message">
              {create.error.message}
            </p>
          )}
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
          {onCancel || submitting ? (
            <button
              className="work-order-form__cancel"
              type="button"
              onClick={onCancel}
              disabled={submitting}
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
          <button
            className="work-order-form__submit"
            type="submit"
            disabled={submitting || Boolean(directory && (!customer || !car))}
          >
            <Icon name="circleCheck" />
            {submitting
              ? 'Saving…'
              : directory
                ? 'Create work order'
                : 'Check details'}
          </button>
        </div>
      </div>
    </form>
  );
}
