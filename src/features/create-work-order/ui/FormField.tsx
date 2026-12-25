import type { ComponentPropsWithRef } from 'react';

type FormFieldProps = ComponentPropsWithRef<'input'> & {
  label: string;
  error?: string;
};

export function FormField({
  label,
  error,
  id,
  required,
  ...props
}: FormFieldProps) {
  return (
    <div className="work-order-form__field">
      <label htmlFor={id}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      <input
        {...props}
        id={id}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? id + '-error' : undefined}
      />
      {error && (
        <p className="work-order-form__field-error" id={id + '-error'}>
          {error}
        </p>
      )}
    </div>
  );
}
