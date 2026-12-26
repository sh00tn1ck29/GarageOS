import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';

import type { Customer } from '@/entities/customer';
import { customerName, useCustomer } from '@/entities/customer';
import { formatMoney, formatOrderDate } from '@/entities/work-order';
import { CustomerOrderDialog } from '@/features/create-work-order';
import { CustomerDialog } from '@/features/manage-customer';
import { apiBaseUrl } from '@/shared/config/api';
import { routePaths } from '@/shared/config/routes';
import { useCanManage, useWorkspace } from '@/shared/model/workspace';
import { RecordTabs } from '@/shared/ui/record-tabs';
import { VehicleDirectory } from '@/widgets/vehicle-directory';

import { CustomerHistory } from './CustomerHistory';

const tabs = [
  ['overview', 'Overview'],
  ['vehicles', 'Vehicles'],
  ['history', 'Service History'],
  ['notes', 'Notes'],
] as const;

function CustomerOverview({ customer }: { customer: Customer }) {
  return (
    <>
      <section className="record-panel">
        <h2>Customer Information</h2>
        <dl>
          <div>
            <dt>Customer ID</dt>
            <dd>{customer.code}</dd>
          </div>
          <div>
            <dt>Full Name</dt>
            <dd>{customerName(customer)}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>
              <a href={'tel:' + customer.phone.replace(/[^\d+]/g, '')}>
                {customer.phone}
              </a>
            </dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>
              {customer.email ? (
                <a href={'mailto:' + customer.email}>{customer.email}</a>
              ) : (
                '—'
              )}
            </dd>
          </div>
          <div>
            <dt>City</dt>
            <dd>{customer.city || '—'}</dd>
          </div>
          <div>
            <dt>Address</dt>
            <dd>{customer.address || '—'}</dd>
          </div>
          <div>
            <dt>Registered On</dt>
            <dd>{formatOrderDate(customer.registeredOn)}</dd>
          </div>
        </dl>
      </section>
      <section className="record-panel">
        <h2>Workshop Activity</h2>
        <dl>
          <div>
            <dt>Total Spending</dt>
            <dd>{formatMoney(customer.totalSpending)}</dd>
          </div>
          <div>
            <dt>Registered Vehicles</dt>
            <dd>{customer.vehicleCount}</dd>
          </div>
          <div>
            <dt>Completed Orders</dt>
            <dd>{customer.completedCount}</dd>
          </div>
          <div>
            <dt>Active Work Orders</dt>
            <dd>{customer.activeCount}</dd>
          </div>
        </dl>
      </section>
    </>
  );
}

function Profile({ customer }: { customer: Customer }) {
  const canManage = useCanManage();
  const [dialog, setDialog] = useState<'edit' | 'order' | 'notes' | null>(null);
  const close = () => setDialog(null);
  const [params] = useSearchParams();
  const active =
    tabs.find(([id]) => id === params.get('tab'))?.[0] ?? 'overview';
  return (
    <div className="record-profile">
      <div className="record-heading">
        <div>
          <h1>{customerName(customer)}</h1>
          <p>Customer Profile</p>
        </div>
        {canManage && (
          <div className="record-profile__actions">
            <button
              type="button"
              className="record-button"
              aria-haspopup="dialog"
              onClick={() => setDialog('edit')}
            >
              Edit Customer
            </button>
            <button
              type="button"
              className="record-button record-button--primary"
              aria-haspopup="dialog"
              onClick={() => setDialog('order')}
            >
              Create Work Order
            </button>
          </div>
        )}
      </div>
      <RecordTabs tabs={tabs} active={active}>
        {active === 'overview' && <CustomerOverview customer={customer} />}
        {active === 'vehicles' && (
          <div className="record-profile__wide">
            <VehicleDirectory ownerId={customer.id} />
          </div>
        )}
        {active === 'history' && <CustomerHistory id={customer.id} />}
        {active === 'notes' && (
          <section className="record-panel record-profile__wide">
            <div className="record-heading">
              <h2>Notes</h2>
              {canManage && (
                <button
                  type="button"
                  className="record-button"
                  aria-haspopup="dialog"
                  onClick={() => setDialog('notes')}
                >
                  Edit Notes
                </button>
              )}
            </div>
            <p className="record-profile__notes">
              {customer.notes || 'No notes yet.'}
            </p>
          </section>
        )}
      </RecordTabs>
      <Link className="record-profile__back" to={routePaths.customers}>
        Back to Customers
      </Link>
      {canManage &&
        dialog &&
        (dialog === 'order' ? (
          <CustomerOrderDialog customer={customer} onClose={close} />
        ) : (
          <CustomerDialog action={dialog} customer={customer} onClose={close} />
        ))}
    </div>
  );
}

export function CustomerDetailsPage() {
  const { id = '' } = useParams();
  const workspace = useWorkspace();
  const { data, isLoading, isError, refetch } = useCustomer(id);
  if (data) return <Profile customer={data} key={data.id} />;
  return (
    <div className="record-panel record-message">
      {isLoading ? (
        <p role="status">Loading customer…</p>
      ) : isError ? (
        <>
          <p role="alert">Unable to load customer.</p>
          <button
            className="record-button"
            type="button"
            onClick={() => refetch()}
          >
            Try again
          </button>
        </>
      ) : (
        <p role="status">
          {workspace || apiBaseUrl
            ? 'Customer not found.'
            : 'Customer data is unavailable.'}
        </p>
      )}
      <Link to={routePaths.customers}>Back to Customers</Link>
    </div>
  );
}
