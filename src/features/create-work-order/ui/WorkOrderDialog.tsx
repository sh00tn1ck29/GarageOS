import './WorkOrderDialog.scss';

import { useEffect, useRef } from 'react';

import { Icon } from '@/shared/ui/icon';

import { WorkOrderForm } from './WorkOrderForm';

type WorkOrderDialogProps = {
  open: boolean;
  onClose: () => void;
};

export function WorkOrderDialog({ open, onClose }: WorkOrderDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog?.open) {
      dialog?.showModal();
      titleRef.current?.focus();
    } else if (!open && dialog?.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      className="work-order-dialog"
      id="new-work-order-dialog"
      ref={dialogRef}
      aria-labelledby="new-work-order-title"
      aria-describedby="new-work-order-description"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
    >
      <div className="work-order-dialog__heading">
        <div>
          <h2 id="new-work-order-title" ref={titleRef} tabIndex={-1}>
            New Work Order
          </h2>
          <p id="new-work-order-description">
            Enter customer, vehicle and service details to prepare a new work
            order.
          </p>
        </div>
        <button
          className="work-order-dialog__close"
          type="button"
          onClick={onClose}
          aria-label="Close new work order"
          title="Close"
        >
          <Icon name="close" />
        </button>
      </div>
      <div className="work-order-dialog__content">
        {open && <WorkOrderForm onCancel={onClose} />}
      </div>
    </dialog>
  );
}
