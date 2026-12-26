import './NewWorkOrderButton.scss';

import { useState } from 'react';

import { useCanManage } from '@/shared/model/workspace';
import { Dialog } from '@/shared/ui/dialog';
import { Icon } from '@/shared/ui/icon';

import { useCreatingOrder } from '../api/useCreateWorkOrder';
import { WorkOrderForm } from './WorkOrderForm';

export function NewWorkOrderButton() {
  const [open, setOpen] = useState(false);
  const saving = useCreatingOrder();
  const allowed = useCanManage();
  if (!allowed) return null;
  const close = () => setOpen(false);

  return (
    <>
      <button
        className="new-work-order-button"
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-controls={open ? 'new-work-order-dialog' : undefined}
      >
        <Icon name="plus" />
        New Work Order
      </button>
      {open && (
        <Dialog
          id="new-work-order-dialog"
          busy={saving}
          title="New Work Order"
          size="large"
          description="Enter customer, vehicle and service details to prepare a new work order."
          onClose={close}
        >
          <WorkOrderForm onCancel={close} />
        </Dialog>
      )}
    </>
  );
}
