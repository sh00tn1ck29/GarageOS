import { useForm } from 'react-hook-form';

import type { Customer, CustomerFields } from '@/entities/customer';
import { customerName } from '@/entities/customer';
import { validEmail, validPhone } from '@/shared/lib/contact';
import { Dialog } from '@/shared/ui/dialog';
import { FormField } from '@/shared/ui/form-field';

import { useSaveCustomer } from '../api/useSaveCustomer';

export type CustomerAction = 'edit' | 'delete' | 'notes';
type Props = (
  | { action: 'add'; customer?: never }
  | { action: CustomerAction; customer: Customer }
) & {
  onClose: () => void;
  onAdded?: (customer: Customer) => void;
};

const titles = {
  add: 'Add Customer',
  edit: 'Edit Customer',
  delete: 'Delete Customer',
  notes: 'Edit Notes',
};
const fields = [
  ['firstName', 'First Name', 'text', 'given-name'],
  ['lastName', 'Last Name', 'text', 'family-name'],
  ['phone', 'Phone Number', 'tel', 'tel'],
  ['email', 'Email', 'email', 'email'],
  ['city', 'City', 'text', 'address-level2'],
  ['address', 'Address', 'text', 'street-address'],
] as const;

export function CustomerDialog({ customer, action, onClose, onAdded }: Props) {
  const save = useSaveCustomer(customer?.id);
  const title = titles[action];
  const editing = action === 'add' || action === 'edit';
  const deleting = action === 'delete';
  const blocked =
    deleting && Boolean(customer.vehicleCount || customer.orderCount);
  const {
    register,
    handleSubmit,
    formState: { isDirty, errors },
  } = useForm<CustomerFields>({
    defaultValues: {
      firstName: customer?.firstName ?? '',
      lastName: customer?.lastName ?? '',
      phone: customer?.phone ?? '',
      email: customer?.email ?? '',
      city: customer?.city ?? '',
      address: customer?.address ?? '',
      notes: customer?.notes ?? '',
    },
  });

  function submit(values: CustomerFields) {
    if (blocked || save.isPending) return;
    const changes = deleting
      ? null
      : action === 'notes'
        ? { notes: values.notes.trim() }
        : {
            firstName: values.firstName.trim(),
            lastName: values.lastName.trim(),
            phone: values.phone.trim(),
            email: values.email.trim(),
            city: values.city.trim(),
            address: values.address.trim(),
            notes: values.notes.trim(),
          };
    save.mutate(changes, {
      onSuccess: (row) => {
        if (action === 'add' && row) onAdded?.(row);
        onClose();
      },
    });
  }

  return (
    <Dialog
      id="customer-dialog"
      title={title}
      size={editing ? 'medium' : 'small'}
      busy={save.isPending}
      onClose={onClose}
      description={
        customer
          ? customerName(customer) + ' · ' + customer.code
          : 'Enter contact details for the new customer.'
      }
    >
      <form className="record-form" noValidate onSubmit={handleSubmit(submit)}>
        <fieldset disabled={save.isPending}>
          {editing && (
            <div className="record-form__grid">
              {fields.map(([name, label, type, autoComplete]) => {
                const required =
                  name === 'firstName' ||
                  name === 'lastName' ||
                  name === 'phone';
                return (
                  <FormField
                    key={name}
                    id={'customer-' + name}
                    label={label}
                    type={type}
                    required={required}
                    autoComplete={autoComplete}
                    maxLength={name === 'phone' ? 25 : 160}
                    error={errors[name]?.message}
                    {...register(name, {
                      validate: (value) => {
                        if (required && !value.trim())
                          return 'This field is required.';
                        if (name === 'phone' && !validPhone(value))
                          return 'Enter a valid phone number.';
                        if (name === 'email' && !validEmail(value))
                          return 'Enter a valid email address.';
                        return true;
                      },
                    })}
                  />
                );
              })}
            </div>
          )}
          {deleting ? (
            <p>
              {blocked
                ? 'This customer has linked vehicles or work orders. The customer record is needed for their service history.'
                : 'Delete this customer from the directory? This cannot be undone.'}
            </p>
          ) : (
            <div className="form-field">
              <label htmlFor="customer-notes">Additional Notes</label>
              <textarea
                id="customer-notes"
                rows={editing ? 3 : 6}
                maxLength={4000}
                {...register('notes')}
              />
            </div>
          )}
        </fieldset>
        {save.isError && (
          <p role="alert" className="form-field__error">
            {save.error.message}
          </p>
        )}
        <div className="record-form__buttons">
          <button
            type="button"
            className="record-button"
            disabled={save.isPending}
            onClick={onClose}
          >
            {blocked ? 'Close' : 'Cancel'}
          </button>
          {!blocked && (
            <button
              type="submit"
              className={
                'record-button record-button--' +
                (deleting ? 'danger' : 'primary')
              }
              disabled={
                save.isPending || (!deleting && action !== 'add' && !isDirty)
              }
            >
              {save.isPending
                ? 'Saving…'
                : action === 'add' || deleting
                  ? title
                  : 'Save Changes'}
            </button>
          )}
        </div>
      </form>
    </Dialog>
  );
}
