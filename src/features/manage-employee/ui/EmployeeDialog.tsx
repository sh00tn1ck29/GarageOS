import './EmployeeDialog.scss';

import { useForm } from 'react-hook-form';

import type { Employee, EmployeeFields } from '@/entities/employee';
import { availability } from '@/entities/employee';
import { validEmail, validPhone } from '@/shared/lib/contact';
import { Dialog } from '@/shared/ui/dialog';
import { FormField } from '@/shared/ui/form-field';

import { useSaveEmployee } from '../api/useSaveEmployee';

type Props = {
  employee?: Employee;
  onClose: () => void;
  onAdded?: (employee: Employee) => void;
};

export function EmployeeDialog({ employee, onClose, onAdded }: Props) {
  const { mutate, isPending, isError, error } = useSaveEmployee(employee?.id);
  const {
    register,
    handleSubmit,
    formState: { isDirty, errors },
  } = useForm<EmployeeFields>({
    defaultValues: {
      firstName: employee?.firstName ?? '',
      lastName: employee?.lastName ?? '',
      specialization: employee?.specialization ?? '',
      availability: employee?.availability ?? 'available',
      phone: employee?.phone ?? '',
      email: employee?.email ?? '',
    },
  });

  function submit(fields: EmployeeFields) {
    if (isPending) return;
    const values = {
      firstName: fields.firstName.trim(),
      lastName: fields.lastName.trim(),
      specialization: fields.specialization.trim(),
      availability: fields.availability,
      phone: fields.phone.trim(),
      email: fields.email.trim(),
    };
    mutate(values, {
      onSuccess: (row) => {
        if (!employee) onAdded?.(row);
        onClose();
      },
    });
  }

  function field(
    name: Exclude<keyof EmployeeFields, 'availability'>,
    label: string,
    type = 'text',
  ) {
    return (
      <FormField
        id={'employee-' + name}
        label={label}
        type={type}
        required
        maxLength={name === 'phone' ? 25 : name === 'email' ? 254 : 120}
        error={errors[name]?.message}
        {...register(name, {
          validate: (value) => {
            if (!value.trim()) return 'This field is required.';
            if (name === 'email' && !validEmail(value))
              return 'Enter a valid email address.';
            if (name === 'phone' && !validPhone(value))
              return 'Enter a valid phone number.';
            return true;
          },
        })}
      />
    );
  }

  return (
    <Dialog
      id="employee-dialog"
      title={employee ? 'Edit Employee' : 'Add Employee'}
      size="compact"
      busy={isPending}
      onClose={onClose}
    >
      <form
        className="record-form employee-form"
        noValidate
        onSubmit={handleSubmit(submit)}
      >
        <fieldset disabled={isPending}>
          <div className="record-form__grid">
            {field('firstName', 'First Name')}
            {field('lastName', 'Last Name')}
            {field('specialization', 'Specialization')}
            <div className="form-field">
              <label htmlFor="employee-availability">Availability</label>
              <select id="employee-availability" {...register('availability')}>
                {Object.entries(availability).map(([key, { label }]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            {field('phone', 'Phone Number', 'tel')}
            {field('email', 'Email', 'email')}
          </div>
        </fieldset>
        {isError && (
          <p role="alert" className="form-field__error">
            {error.message}
          </p>
        )}
        <div className="record-form__buttons">
          <button
            type="button"
            className="record-button"
            disabled={isPending}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="record-button record-button--primary"
            disabled={isPending || Boolean(employee && !isDirty)}
          >
            {isPending ? 'Saving…' : employee ? 'Save Changes' : 'Add Employee'}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
