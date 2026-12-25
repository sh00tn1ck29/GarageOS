import { useIsMutating } from '@tanstack/react-query';
import { useState } from 'react';

import { routePaths } from '@/shared/config/routes';
import { Dialog } from '@/shared/ui/dialog';

import { clearDemoStorage } from '../model/resetDemo';

export function DemoData() {
  const [dialog, setDialog] = useState<'closed' | 'confirm' | 'error'>(
    'closed',
  );
  const saving = useIsMutating() > 0;

  function restore() {
    if (saving) return;
    try {
      clearDemoStorage(window.localStorage);
    } catch {
      setDialog('error');
      return;
    }
    // MSW builds the workshop records in memory when the app starts.
    window.location.replace(routePaths.settings);
  }

  return (
    <section
      className="record-panel settings__panel"
      aria-labelledby="demo-heading"
    >
      <h2 id="demo-heading">Demo Data</h2>
      <p>
        Restore the original workshop records and settings. Changes in this
        browser will be lost.
      </p>
      <button
        type="button"
        className="record-button"
        aria-haspopup="dialog"
        disabled={saving}
        onClick={() => setDialog('confirm')}
      >
        Reset Demo Data
      </button>
      {dialog !== 'closed' && (
        <Dialog
          id="reset-demo"
          title="Reset Demo Data?"
          description="This will restore the original customers, vehicles, employees, work orders, workshop information and dark theme in this browser. You cannot undo this action."
          onClose={() => setDialog('closed')}
        >
          <div className="settings__confirmation">
            {dialog === 'error' && (
              <p className="form-field__error" role="alert">
                Unable to reset the demo. Check your browser storage and try
                again.
              </p>
            )}
            <div className="settings__buttons">
              <button
                type="button"
                className="record-button"
                onClick={() => setDialog('closed')}
              >
                Cancel
              </button>
              <button
                type="button"
                className="record-button record-button--danger"
                disabled={saving}
                onClick={restore}
              >
                Reset Demo Data
              </button>
            </div>
          </div>
        </Dialog>
      )}
    </section>
  );
}
