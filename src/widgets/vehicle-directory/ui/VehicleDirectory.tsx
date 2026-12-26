import './VehicleDirectory.scss';

import { useState } from 'react';
import { useSearchParams } from 'react-router';

import type { Vehicle } from '@/entities/vehicle';
import { useVehicles, vehicleStatuses } from '@/entities/vehicle';
import { VehicleOrderDialog } from '@/features/create-work-order';
import type { VehicleAction } from '@/features/manage-vehicle';
import { VehicleDialog } from '@/features/manage-vehicle';
import { apiBaseUrl } from '@/shared/config/api';
import { useCanManage, useWorkspace } from '@/shared/model/workspace';
import { DirectoryTable } from '@/shared/ui/directory-table';
import { Icon } from '@/shared/ui/icon';
import { Pagination } from '@/shared/ui/pagination';

import { columns, directory } from '../model/directory';
import { VehicleRow } from './VehicleRow';

type Selection =
  { action: 'add' } | { action: VehicleAction | 'order'; vehicle: Vehicle };

export function VehicleDirectory({ ownerId }: { ownerId?: string }) {
  const canManage = useCanManage();
  const workspace = useWorkspace();
  const { data = [], isLoading, isError, refetch } = useVehicles();
  const vehicles = ownerId
    ? data.filter((row) => row.ownerId === ownerId)
    : data;
  const [params, setParams] = useSearchParams();
  const [selection, setSelection] = useState<Selection | null>(null);
  const close = () => setSelection(null);
  const { rows, pagination, manufacturers, sort, descending } = directory(
    vehicles,
    params,
  );

  function change(values: Record<string, string>) {
    const next = new URLSearchParams(params);
    if (!('page' in values)) next.delete('page');
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: !('page' in values), preventScrollReset: true });
  }
  const addButton = canManage && (
    <button
      className="record-button record-button--primary"
      type="button"
      disabled={!workspace && !apiBaseUrl}
      onClick={() => setSelection({ action: 'add' })}
      aria-haspopup="dialog"
    >
      <Icon name="plus" />
      Add Vehicle
    </button>
  );
  const searchLabel = 'Search make, model, VIN or plate';
  return (
    <div className="directory vehicle-directory">
      {!ownerId && (
        <div className="record-heading">
          <div>
            <h1>Vehicles</h1>
            <p>Manage registered vehicles and their service histories.</p>
          </div>
          {addButton}
        </div>
      )}
      <section
        className="record-panel"
        aria-label="Vehicle directory"
        aria-busy={isLoading}
      >
        <h2>
          {ownerId ? 'Registered Vehicles' : 'Vehicle Directory'}{' '}
          <span aria-live="polite">{pagination.total}</span>
          {ownerId && addButton}
        </h2>
        {!ownerId && (
          <div className="directory__filters">
            <input
              type="search"
              aria-label={searchLabel}
              placeholder={searchLabel}
              value={params.get('q') ?? ''}
              onChange={(event) => change({ q: event.target.value })}
            />
            <select
              aria-label="Manufacturer filter"
              value={params.get('make') ?? ''}
              onChange={(event) => change({ make: event.target.value })}
            >
              <option value="">All Manufacturers</option>
              {manufacturers.map((make) => (
                <option key={make}>{make}</option>
              ))}
            </select>
            <select
              aria-label="Vehicle service status filter"
              value={params.get('status') ?? ''}
              onChange={(event) => change({ status: event.target.value })}
            >
              <option value="">All Service Statuses</option>
              {Object.entries(vehicleStatuses).map(([key, { label }]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
            {['q', 'make', 'status'].some((key) => params.has(key)) && (
              <button
                type="button"
                className="record-button"
                onClick={() => change({ q: '', make: '', status: '' })}
              >
                Clear Filters
              </button>
            )}
          </div>
        )}
        {isLoading ? (
          <p role="status" className="record-message">
            Loading vehicles…
          </p>
        ) : isError ? (
          <div role="alert" className="record-message">
            Unable to load vehicles.
            <button
              type="button"
              className="record-button"
              onClick={() => refetch()}
            >
              Try again
            </button>
          </div>
        ) : !rows.length ? (
          <p role="status" className="record-message">
            {vehicles.length
              ? 'No vehicles match these filters.'
              : 'No vehicles yet.'}
          </p>
        ) : (
          <>
            <DirectoryTable
              label="Vehicles"
              columns={columns}
              sort={sort}
              descending={descending}
              change={change}
            >
              {rows.map((vehicle) => (
                <VehicleRow
                  key={vehicle.id}
                  vehicle={vehicle}
                  onAction={(action) => setSelection({ vehicle, action })}
                />
              ))}
            </DirectoryTable>
            <Pagination
              label="Vehicle pagination"
              {...pagination}
              onPageChange={(page) =>
                change({ page: page === 1 ? '' : String(page) })
              }
            />
          </>
        )}
      </section>
      {canManage &&
        selection &&
        (selection.action === 'order' ? (
          <VehicleOrderDialog vehicle={selection.vehicle} onClose={close} />
        ) : (
          <VehicleDialog
            ownerId={ownerId}
            action={selection.action}
            vehicle={selection.action === 'add' ? undefined : selection.vehicle}
            onClose={close}
            onAdded={() =>
              change({
                q: '',
                make: '',
                status: '',
                sort: '',
                direction: '',
                page: String(Math.ceil((vehicles.length + 1) / 10)),
              })
            }
          />
        ))}
    </div>
  );
}
