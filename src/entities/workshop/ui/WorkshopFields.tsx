import type { UseFormReturn } from 'react-hook-form';

import { FormField } from '@/shared/ui/form-field';

import type { Workshop } from '../model/workshop';
import { validateWorkshopField } from '../model/workshop';

const fields = [
  ['name', 'Workshop Name', 'text', 'organization', 120],
  ['address', 'Workshop Address', 'text', 'street-address', 240],
  ['phone', 'Contact Phone', 'tel', 'tel', 25],
  ['email', 'Contact Email', 'email', 'email', 254],
] as const;

export function WorkshopFields({
  form,
  readOnly,
}: {
  form: UseFormReturn<Workshop>;
  readOnly?: boolean;
}) {
  const {
    register,
    formState: { errors, isSubmitting },
  } = form;
  return fields.map(([name, label, type, autoComplete, maxLength]) => (
    <FormField
      key={name}
      id={'workshop-' + name}
      label={label}
      type={type}
      autoComplete={autoComplete}
      maxLength={maxLength}
      required
      readOnly={readOnly || isSubmitting}
      error={errors[name]?.message}
      {...register(name, {
        setValueAs: (value: string) => value.trim(),
        validate: (value) => validateWorkshopField(name, value),
      })}
    />
  ));
}
