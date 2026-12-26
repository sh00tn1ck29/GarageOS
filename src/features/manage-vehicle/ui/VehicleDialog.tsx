import { useForm } from 'react-hook-form';

import type { Vehicle, VehicleFields } from '@/entities/vehicle';
import {
  fuels,
  transmissions,
  vehicleName,
  vinPattern,
} from '@/entities/vehicle';
import { Dialog } from '@/shared/ui/dialog';
import { FormField } from '@/shared/ui/form-field';

import { useSaveVehicle } from '../api/useSaveVehicle';
import { useVehicleOwners } from '../api/useVehicleOwners';

export type VehicleAction = 'edit' | 'notes' | 'archive' | 'delete';
type Props = {
  action: VehicleAction | 'add';
  vehicle?: Vehicle;
  ownerId?: string;
  onClose: () => void;
  onAdded?: (vehicle: Vehicle) => void;
};

const titles = {
  add: 'Add Vehicle',
  edit: 'Edit Vehicle',
  notes: 'Edit Notes',
  archive: 'Archive Vehicle',
  delete: 'Delete Vehicle',
};

export function VehicleDialog({
  action,
  vehicle,
  ownerId,
  onClose,
  onAdded,
}: Props) {
  const adding = action === 'add';
  const editing = adding || action === 'edit';
  const archived = vehicle?.status === 'archived';
  const blocked = action === 'delete' && Boolean(vehicle?.orderCount);
  const title =
    action === 'archive' && archived ? 'Restore Vehicle' : titles[action];
  const owners = useVehicleOwners(adding);
  const save = useSaveVehicle(vehicle?.id);
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<VehicleFields>({
    defaultValues: vehicle
      ? {
          make: vehicle.make,
          model: vehicle.model,
          year: vehicle.year,
          vin: vehicle.vin,
          registration: vehicle.registration,
          engine: vehicle.engine,
          fuel: vehicle.fuel,
          transmission: vehicle.transmission,
          mileage: vehicle.mileage,
          ownerId: vehicle.ownerId,
          notes: vehicle.notes,
        }
      : {
          ownerId: ownerId ?? '',
          year: new Date().getFullYear(),
          mileage: 0,
          fuel: 'Petrol',
          transmission: 'Manual',
          notes: '',
        },
  });

  function submit(fields: VehicleFields) {
    if (blocked || save.isPending) return;
    const changes =
      action === 'delete'
        ? null
        : action === 'archive'
          ? { archived: !archived }
          : action === 'notes'
            ? { notes: fields.notes.trim() }
            : {
                ...fields,
                ownerId: ownerId ?? fields.ownerId,
                make: fields.make.trim(),
                model: fields.model.trim(),
                registration: fields.registration.trim().toUpperCase(),
                vin: fields.vin.trim().toUpperCase(),
                engine: fields.engine.trim(),
                notes: fields.notes.trim(),
              };
    save.mutate(changes, {
      onSuccess: (row) => {
        if (adding && row) onAdded?.(row);
        onClose();
      },
    });
  }

  function textField(
    name: 'make' | 'model' | 'registration' | 'engine' | 'vin',
    label: string,
  ) {
    return (
      <FormField
        id={'vehicle-' + name}
        label={label}
        required
        maxLength={name === 'vin' ? 17 : 80}
        {...register(name, {
          validate: (value) => {
            if (!value.trim()) return 'This field is required.';
            if (name === 'registration' && !value.replace(/[\s-]/g, ''))
              return 'Enter a valid registration plate.';
            if (name === 'vin' && !vinPattern.test(value.trim()))
              return 'Use 17 letters and digits, excluding I, O and Q.';
            return true;
          },
        })}
        error={errors[name]?.message}
      />
    );
  }

  return (
    <Dialog
      id="vehicle-dialog"
      title={title}
      description={
        vehicle
          ? vehicleName(vehicle) + ' · ' + vehicle.registration
          : 'Enter the vehicle details and choose its owner.'
      }
      size={editing ? 'medium' : 'small'}
      onClose={onClose}
      busy={save.isPending}
    >
      <form className="record-form" onSubmit={handleSubmit(submit)} noValidate>
        <fieldset disabled={save.isPending}>
          {editing && (
            <div className="record-form__grid">
              {textField('make', 'Manufacturer')}
              {textField('model', 'Model')}
              <FormField
                type="number"
                label="Production Year"
                id="vehicle-year"
                required
                {...register('year', {
                  valueAsNumber: true,
                  validate: (value) =>
                    (Number.isInteger(value) &&
                      value >= 1886 &&
                      value <= new Date().getFullYear() + 1) ||
                    'Enter a valid production year.',
                })}
                error={errors.year?.message}
              />
              {textField('vin', 'VIN')}
              {textField('registration', 'Registration Plate')}
              {textField('engine', 'Engine')}
              <div className="form-field">
                <label htmlFor="vehicle-fuel">Fuel Type</label>
                <select id="vehicle-fuel" {...register('fuel')}>
                  {fuels.map((fuel) => (
                    <option key={fuel}>{fuel}</option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="vehicle-transmission">Transmission</label>
                <select id="vehicle-transmission" {...register('transmission')}>
                  {transmissions.map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </select>
              </div>
              <FormField
                type="number"
                label="Mileage (km)"
                id="vehicle-mileage"
                min={0}
                required
                {...register('mileage', {
                  valueAsNumber: true,
                  validate: (value) =>
                    (Number.isSafeInteger(value) &&
                      value >= 0 &&
                      value <= 9_999_999_999) ||
                    'Enter whole kilometres from 0 to 9,999,999,999.',
                })}
                error={errors.mileage?.message}
              />
              <div className="form-field">
                <label htmlFor="vehicle-owner">Owner</label>
                {adding ? (
                  <select
                    id="vehicle-owner"
                    disabled={Boolean(ownerId)}
                    {...register('ownerId', { required: 'Choose an owner.' })}
                    aria-invalid={Boolean(errors.ownerId)}
                  >
                    <option value="">
                      {owners.isLoading ? 'Loading owners…' : 'Choose an owner'}
                    </option>
                    {owners.data?.map((owner) => (
                      <option key={owner.id} value={owner.id}>
                        {owner.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id="vehicle-owner"
                    disabled
                    value={vehicle?.owner.name}
                  />
                )}
                {owners.isError && (
                  <button
                    type="button"
                    className="record-button"
                    onClick={() => owners.refetch()}
                  >
                    Retry loading owners
                  </button>
                )}
                {errors.ownerId && (
                  <p className="form-field__error" role="alert">
                    {errors.ownerId.message}
                  </p>
                )}
              </div>
            </div>
          )}
          {(editing || action === 'notes') && (
            <div className="form-field">
              <label htmlFor="vehicle-notes">Notes</label>
              <textarea
                id="vehicle-notes"
                rows={editing ? 3 : 6}
                maxLength={4000}
                {...register('notes')}
              />
            </div>
          )}
          {action === 'archive' && (
            <p>
              {archived
                ? 'Restore this vehicle to active use?'
                : 'Archive this vehicle? Its service history will remain available.'}
            </p>
          )}
          {action === 'delete' && (
            <p>
              {blocked
                ? 'This vehicle has work orders. Archive it to keep its service history.'
                : 'Delete this vehicle from the directory? This cannot be undone.'}
            </p>
          )}
        </fieldset>
        {save.isError && (
          <p className="form-field__error" role="alert">
            {save.error.message}
          </p>
        )}
        <div className="record-form__buttons">
          <button
            type="button"
            className="record-button"
            onClick={onClose}
            disabled={save.isPending}
          >
            {blocked ? 'Close' : 'Cancel'}
          </button>
          {!blocked && (
            <button
              type="submit"
              className={
                'record-button record-button--' +
                (action === 'delete' ? 'danger' : 'primary')
              }
              disabled={
                save.isPending ||
                (adding && !owners.data) ||
                ((action === 'notes' || action === 'edit') && !isDirty)
              }
            >
              {save.isPending
                ? 'Saving…'
                : action === 'edit' || action === 'notes'
                  ? 'Save Changes'
                  : title}
            </button>
          )}
        </div>
      </form>
    </Dialog>
  );
}
