import { useState } from 'react';
import { useForm } from 'react-hook-form';

import type { Workshop } from '@/entities/workshop';
import { useWorkshopStore, validateWorkshopField } from '@/entities/workshop';
import { FormField } from '@/shared/ui/form-field';

const fields = [
  ['name', 'Workshop Name', 'text', 'organization', 120],
  ['address', 'Workshop Address', 'text', 'street-address', 240],
  ['phone', 'Contact Phone', 'tel', 'tel', 25],
  ['email', 'Contact Email', 'email', 'email', 254],
] as const;

export function WorkshopForm() {
  const workshop = useWorkshopStore((state) => state.workshop);
  const saveWorkshop = useWorkshopStore((state) => state.saveWorkshop);
  const [result, setResult] = useState<'saved' | 'error' | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Workshop>({ defaultValues: workshop });

  function submit(values: Workshop) {
    if (!saveWorkshop(values)) {
      setResult('error');
      return;
    }
    reset(values);
    setResult('saved');
  }

  return (
    <form
      className="record-panel record-form record-form--compact settings__panel settings__workshop"
      aria-labelledby="workshop-heading"
      noValidate
      onSubmit={handleSubmit(submit)}
      onChange={() => setResult(null)}
    >
      <h2 id="workshop-heading">Workshop Information</h2>
      <div className="record-form__grid">
        {fields.map(([name, label, type, autoComplete, maxLength]) => (
          <FormField
            key={name}
            id={'workshop-' + name}
            label={label}
            type={type}
            autoComplete={autoComplete}
            maxLength={maxLength}
            required
            error={errors[name]?.message}
            {...register(name, {
              setValueAs: (value: string) => value.trim(),
              validate: (value) => validateWorkshopField(name, value),
            })}
          />
        ))}
      </div>
      <div className="settings__save">
        <button type="submit" className="record-button record-button--primary">
          Save Workshop Settings
        </button>
        {result === 'saved' && <p role="status">Workshop settings saved.</p>}
        {result === 'error' && (
          <p role="alert" className="form-field__error">
            Unable to save workshop settings. Check your browser storage and try
            again.
          </p>
        )}
      </div>
    </form>
  );
}
