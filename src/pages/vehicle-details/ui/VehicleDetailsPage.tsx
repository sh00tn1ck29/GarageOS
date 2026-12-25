import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { generatePath, Link, useParams, useSearchParams } from 'react-router';

import type { Vehicle } from '@/entities/vehicle';
import {
  mileageLabel,
  useVehicle,
  vehicleName,
  VehicleStatus,
} from '@/entities/vehicle';
import type { WorkOrderListItem } from '@/entities/work-order';
import { formatMoney, formatOrderDate } from '@/entities/work-order';
import { VehicleOrderDialog } from '@/features/create-work-order';
import { VehicleDialog } from '@/features/manage-vehicle';
import { getJson } from '@/shared/api/getJson';
import { apiBaseUrl } from '@/shared/config/api';
import { routePaths } from '@/shared/config/routes';
import { RecordTabs } from '@/shared/ui/record-tabs';

import { ServiceHistory } from './ServiceHistory';

const tabs = [
  ['overview', 'Overview'],
  ['history', 'Service History'],
  ['technical', 'Technical Information'],
  ['notes', 'Notes'],
] as const;

function Overview({ vehicle }: { vehicle: Vehicle }) {
  return (
    <>
      <section className="record-panel">
        <h2>Vehicle Information</h2>
        <dl>
          <div>
            <dt>Registration Plate</dt>
            <dd>{vehicle.registration}</dd>
          </div>
          <div>
            <dt>VIN</dt>
            <dd>{vehicle.vin}</dd>
          </div>
          <div>
            <dt>Mileage</dt>
            <dd>{mileageLabel(vehicle.mileage)}</dd>
          </div>
          <div>
            <dt>Service Status</dt>
            <dd>
              <VehicleStatus status={vehicle.status} />
            </dd>
          </div>
        </dl>
      </section>
      <section className="record-panel">
        <h2>Ownership &amp; Service</h2>
        <dl>
          <div>
            <dt>Owner</dt>
            <dd>
              <Link
                to={generatePath(routePaths.customerDetails, {
                  id: vehicle.owner.id,
                })}
              >
                {vehicle.owner.name}
              </Link>
            </dd>
          </div>
          <div>
            <dt>Owner Phone</dt>
            <dd>{vehicle.owner.phone}</dd>
          </div>
          <div>
            <dt>Last Service</dt>
            <dd>{formatOrderDate(vehicle.lastService)}</dd>
          </div>
          <div>
            <dt>Total Repair Costs</dt>
            <dd>{formatMoney(vehicle.repairCosts)}</dd>
          </div>
        </dl>
      </section>
    </>
  );
}

function Specifications({ vehicle }: { vehicle: Vehicle }) {
  const values = {
    Manufacturer: vehicle.make,
    Model: vehicle.model,
    'Production Year': vehicle.year,
    VIN: vehicle.vin,
    'Registration Plate': vehicle.registration,
    Engine: vehicle.engine,
    'Fuel Type': vehicle.fuel,
    Transmission: vehicle.transmission,
    Mileage: mileageLabel(vehicle.mileage),
  };
  return (
    <section className="record-panel record-profile__wide">
      <h2>Technical Specifications</h2>
      <dl>
        {Object.entries(values).map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Profile({ vehicle }: { vehicle: Vehicle }) {
  const [dialog, setDialog] = useState<'edit' | 'notes' | 'order' | null>(null);
  const close = () => setDialog(null);
  const [params] = useSearchParams();
  const active =
    tabs.find(([id]) => id === params.get('tab'))?.[0] ?? 'overview';

  const showHistory = active === 'overview' || active === 'history';
  const orders = useQuery({
    queryKey: ['vehicles', 'orders', vehicle.id],
    queryFn: ({ signal }) =>
      getJson<WorkOrderListItem[]>(
        '/work-orders?vehicleId=' + encodeURIComponent(vehicle.id),
        signal,
      ),
    enabled: showHistory,
  });
  return (
    <div className="record-profile">
      <div className="record-heading">
        <div>
          <h1>{vehicleName(vehicle)}</h1>
          <p>{vehicle.registration} · Vehicle Profile</p>
        </div>
        <div className="record-profile__actions">
          <button
            type="button"
            className="record-button"
            aria-haspopup="dialog"
            onClick={() => setDialog('edit')}
          >
            Edit Vehicle
          </button>
          <button
            type="button"
            className="record-button record-button--primary"
            aria-haspopup="dialog"
            disabled={vehicle.status === 'archived'}
            onClick={() => setDialog('order')}
          >
            Create Work Order
          </button>
        </div>
      </div>
      <RecordTabs tabs={tabs} active={active}>
        {active === 'overview' && <Overview vehicle={vehicle} />}
        {showHistory &&
          (orders.isError ? (
            <div role="alert" className="record-message record-profile__wide">
              Unable to load service history.
              <button
                className="record-button"
                type="button"
                onClick={() => orders.refetch()}
              >
                Try again
              </button>
            </div>
          ) : orders.data ? (
            <ServiceHistory
              orders={orders.data}
              showTable={active === 'history'}
            />
          ) : (
            <p className="record-message record-profile__wide" role="status">
              Loading service history…
            </p>
          ))}
        {active === 'technical' && <Specifications vehicle={vehicle} />}
        {active === 'notes' && (
          <section className="record-panel record-profile__wide">
            <div className="record-heading">
              <h2>Notes</h2>
              <button
                className="record-button"
                type="button"
                onClick={() => setDialog('notes')}
                aria-haspopup="dialog"
              >
                Edit Notes
              </button>
            </div>
            <p className="record-profile__notes">
              {vehicle.notes || 'No notes yet.'}
            </p>
          </section>
        )}
      </RecordTabs>
      <Link className="record-profile__back" to={routePaths.vehicles}>
        Back to Vehicles
      </Link>
      {dialog &&
        (dialog === 'order' ? (
          <VehicleOrderDialog vehicle={vehicle} onClose={close} />
        ) : (
          <VehicleDialog action={dialog} vehicle={vehicle} onClose={close} />
        ))}
    </div>
  );
}

export function VehicleDetailsPage() {
  const { id = '' } = useParams();
  const { data, isLoading, isError, refetch } = useVehicle(id);
  if (data) return <Profile key={data.id} vehicle={data} />;
  return (
    <div className="record-panel record-message">
      {isLoading ? (
        <p role="status">Loading vehicle…</p>
      ) : isError ? (
        <>
          <p role="alert">Unable to load vehicle.</p>
          <button
            className="record-button"
            type="button"
            onClick={() => refetch()}
          >
            Try again
          </button>
        </>
      ) : (
        <p role="status">
          {apiBaseUrl ? 'Vehicle not found.' : 'Vehicle data is unavailable.'}
        </p>
      )}
      <Link to={routePaths.vehicles}>Back to Vehicles</Link>
    </div>
  );
}
