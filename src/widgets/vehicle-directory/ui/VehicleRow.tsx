import { useId, useRef } from 'react';
import { generatePath, Link } from 'react-router';

import type { Vehicle } from '@/entities/vehicle';
import { mileageLabel, vehicleName, VehicleStatus } from '@/entities/vehicle';
import { formatOrderDate } from '@/entities/work-order';
import type { VehicleAction } from '@/features/manage-vehicle';
import { routePaths } from '@/shared/config/routes';
import { useCanManage } from '@/shared/model/workspace';
import { Icon } from '@/shared/ui/icon';

type Props = {
  vehicle: Vehicle;
  onAction: (action: VehicleAction | 'order') => void;
};

export function VehicleRow({ vehicle, onAction }: Props) {
  const canManage = useCanManage();
  const menu = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const target = generatePath(routePaths.vehicleDetails, { id: vehicle.id });
  const archived = vehicle.status === 'archived';
  function select(action: VehicleAction | 'order') {
    document.getElementById(menu)?.hidePopover();
    trigger.current?.focus({ preventScroll: true });
    onAction(action);
  }
  return (
    <tr>
      <th scope="row">
        <Link to={target}>{vehicleName(vehicle)}</Link>
      </th>
      <td>{vehicle.registration}</td>
      <td>{vehicle.vin}</td>
      <td>{vehicle.year}</td>
      <td>{mileageLabel(vehicle.mileage)}</td>
      <td>
        <Link
          to={generatePath(routePaths.customerDetails, {
            id: vehicle.owner.id,
          })}
        >
          {vehicle.owner.name}
        </Link>
      </td>
      <td>{formatOrderDate(vehicle.lastService)}</td>
      <td>
        <VehicleStatus status={vehicle.status} />
      </td>
      <td>
        <button
          ref={trigger}
          type="button"
          className="directory__trigger"
          popoverTarget={menu}
          aria-label={'Actions for ' + vehicle.registration}
        >
          <Icon name="more" strokeWidth={3} />
        </button>
        <div className="directory__menu" id={menu} popover="auto">
          <Link to={target}>
            <Icon name="eye" />
            View Details
          </Link>
          {canManage && (
            <>
              <button type="button" onClick={() => select('edit')}>
                <Icon name="edit" />
                Edit Vehicle
              </button>
              <button
                type="button"
                disabled={archived}
                onClick={() => select('order')}
              >
                <Icon name="clipboard" />
                Create Work Order
              </button>
              <button type="button" onClick={() => select('archive')}>
                <Icon name="car" />
                {archived ? 'Restore Vehicle' : 'Archive Vehicle'}
              </button>
              <button
                type="button"
                className="directory__delete"
                onClick={() => select('delete')}
              >
                <Icon name="circleX" />
                Delete Vehicle
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}
