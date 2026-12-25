import './NewWorkOrderButton.scss';

import { useState } from 'react';

import { Icon } from '@/shared/ui/icon';

import { WorkOrderDialog } from './WorkOrderDialog';

export function NewWorkOrderButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        className="new-work-order-button"
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-controls="new-work-order-dialog"
      >
        <Icon name="plus" />
        New Work Order
      </button>
      <WorkOrderDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
