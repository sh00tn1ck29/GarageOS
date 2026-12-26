import './AccessPanel.scss';

import type { PropsWithChildren } from 'react';

import { Icon } from '@/shared/ui/icon';

import blueprint from './workshop.svg';

export function AccessPanel({ children }: PropsWithChildren) {
  return (
    <main className="access">
      <div className="access__card">
        <div className="access__brand">
          <span>
            <Icon name="shield" />
          </span>
          <div>
            Garage<strong>OS</strong>
          </div>
        </div>
        <div className="access__art" aria-hidden="true">
          <img src={blueprint} alt="" />
          <div className="access__caption">
            <span>Shop operations</span>
            <span>GarageOS</span>
          </div>
        </div>
        <section className="access__body">{children}</section>
      </div>
    </main>
  );
}
