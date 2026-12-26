import { useState } from 'react';
import { useForm } from 'react-hook-form';

import type { Workshop } from '@/entities/workshop';
import { useWorkshopStore, WorkshopFields } from '@/entities/workshop';
import { useWorkspaceSession } from '@/shared/model/workspace';

export function WorkshopForm() {
  const session = useWorkspaceSession();
  const readOnly = Boolean(session && session.current.role !== 'owner');
  const local = useWorkshopStore((state) => state.workshop);
  const saveWorkshop = useWorkshopStore((state) => state.saveWorkshop);
  const [result, setResult] = useState<'saved' | 'error' | null>(null);
  const { name, address, phone, email } = session?.current ?? local;
  const form = useForm<Workshop>({
    defaultValues: { name, address, phone, email },
  });
  async function submit(values: Workshop) {
    if (readOnly) return;
    try {
      if (session) await session.updateWorkshop(values);
      else if (!saveWorkshop(values)) throw new Error('Storage unavailable');
      form.reset(values);
      setResult('saved');
    } catch {
      setResult('error');
    }
  }
  return (
    <form
      className="record-panel record-form record-form--compact settings__panel settings__workshop"
      aria-labelledby="workshop-heading"
      noValidate
      onSubmit={form.handleSubmit(submit)}
      onChange={() => setResult(null)}
    >
      <h2 id="workshop-heading">Workshop Information</h2>
      <div className="record-form__grid">
        <WorkshopFields form={form} readOnly={readOnly} />
      </div>
      <div className="settings__save">
        {readOnly ? (
          <p>Only the workshop owner can change these details.</p>
        ) : (
          <button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="record-button record-button--primary"
          >
            {form.formState.isSubmitting ? 'Saving…' : 'Save Workshop Settings'}
          </button>
        )}
        {result === 'saved' && <p role="status">Workshop settings saved.</p>}
        {result === 'error' && (
          <p role="alert" className="form-field__error">
            {session
              ? 'Unable to save workshop settings. Check your connection and permissions.'
              : 'Unable to save workshop settings. Check your browser storage and try again.'}
          </p>
        )}
      </div>
    </form>
  );
}
