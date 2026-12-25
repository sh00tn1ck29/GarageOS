import './Dialog.scss';

import type { ReactNode } from 'react';
import { useLayoutEffect, useRef } from 'react';

import { Icon } from '../icon';

type DialogProps = {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
  onClose: () => void;
  busy?: boolean;
  size?: 'small' | 'compact' | 'medium' | 'large';
};

export function Dialog({
  id,
  title,
  description,
  children,
  onClose,
  busy,
  size = 'small',
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    dialog.showModal();
    titleRef.current?.focus();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      className={`dialog dialog--${size}`}
      id={id}
      ref={dialogRef}
      aria-labelledby={id + '-title'}
      aria-describedby={description ? id + '-description' : undefined}
      aria-busy={busy}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <div className="dialog__heading">
        <div>
          <h2 id={id + '-title'} ref={titleRef} tabIndex={-1}>
            {title}
          </h2>
          {description && <p id={id + '-description'}>{description}</p>}
        </div>
        <button
          className="dialog__close"
          type="button"
          disabled={busy}
          onClick={onClose}
          aria-label={`Close ${title.toLowerCase()}`}
          title="Close"
        >
          <Icon name="close" />
        </button>
      </div>
      <div className="dialog__content">{children}</div>
    </dialog>
  );
}
