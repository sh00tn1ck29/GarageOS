import type { Control } from 'react-hook-form';
import { useController } from 'react-hook-form';
import { generatePath, Link } from 'react-router';

import type { Customer } from '@/entities/customer';
import { customerName } from '@/entities/customer';
import type { Vehicle } from '@/entities/vehicle';
import { vehicleName } from '@/entities/vehicle';
import { routePaths } from '@/shared/config/routes';
import { FormField } from '@/shared/ui/form-field';

import type { WorkOrderFormValues } from '../model/types';

type Props<T> = {
  id: string;
  control: Control<WorkOrderFormValues, boolean>;
  rows: T[];
  current?: T;
  locked: boolean;
  choose: (row?: T) => void;
  add?: () => void;
};

export function CustomerFields({
  id,
  control,
  rows,
  current,
  locked,
  choose,
  add,
}: Props<Customer>) {
  const { field } = useController({ control, name: 'customerId' });
  return (
    <>
      <div className="form-field work-order-form__wide">
        <label htmlFor={id + '-customerId'}>
          Customer <span aria-hidden="true">*</span>
        </label>
        <select
          {...field}
          id={id + '-customerId'}
          required
          disabled={locked || !rows.length}
          onChange={(event) =>
            choose(rows.find((row) => row.id === event.target.value))
          }
        >
          <option value="">Select a customer</option>
          {rows.map((row) => (
            <option key={row.id} value={row.id}>
              {customerName(row)} · {row.code}
            </option>
          ))}
        </select>
        {!rows.length && !locked && (
          <p className="work-order-form__info">
            Add your first customer to get started.
          </p>
        )}
        {locked && !current && (
          <p role="alert">This customer is no longer available.</p>
        )}
        {!locked &&
          (add ? (
            <button className="record-button" type="button" onClick={add}>
              Add customer
            </button>
          ) : (
            <Link to={routePaths.customers}>Open customer directory</Link>
          ))}
      </div>
      {current && (
        <>
          <FormField
            id={id + '-phone'}
            label="Phone number"
            readOnly
            value={current.phone}
          />
          <FormField
            id={id + '-email'}
            label="Email address"
            readOnly
            value={current.email || '—'}
          />
        </>
      )}
    </>
  );
}

export function VehicleFields({
  id,
  control,
  rows,
  current,
  locked,
  choose,
  add,
  customer,
  onLeave,
}: Props<Vehicle> & { customer?: Customer; onLeave?: () => void }) {
  const { field } = useController({ control, name: 'vehicleId' });
  return (
    <>
      <div className="form-field work-order-form__wide">
        <label htmlFor={id + '-vehicleId'}>
          Registered vehicle <span aria-hidden="true">*</span>
        </label>
        <select
          {...field}
          id={id + '-vehicleId'}
          required
          disabled={locked || !rows.length}
          onChange={(event) =>
            choose(rows.find((row) => row.id === event.target.value))
          }
        >
          <option value="">
            {customer ? 'Select a vehicle' : 'Select a customer first'}
          </option>
          {rows.map((row) => (
            <option key={row.id} value={row.id}>
              {vehicleName(row)} · {row.registration}
            </option>
          ))}
        </select>
        {customer && !locked && !rows.length && (
          <p className="work-order-form__info">
            This customer has no active vehicles.
          </p>
        )}
        {customer && locked && !current && (
          <p role="alert">This vehicle is unavailable for new work orders.</p>
        )}
        {customer &&
          !locked &&
          (add ? (
            <button className="record-button" type="button" onClick={add}>
              Add vehicle
            </button>
          ) : (
            <Link
              onClick={onLeave}
              to={{
                pathname: generatePath(routePaths.customerDetails, {
                  id: customer.id,
                }),
                search: '?tab=vehicles',
              }}
            >
              Open customer vehicles
            </Link>
          ))}
      </div>
      {current && (
        <FormField id={id + '-vin'} label="VIN" value={current.vin} readOnly />
      )}
    </>
  );
}
