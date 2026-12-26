import './CustomersPage.scss';

import { useState } from 'react';
import { generatePath, useNavigate, useSearchParams } from 'react-router';

import type { Customer } from '@/entities/customer';
import { useCustomers } from '@/entities/customer';
import { CustomerOrderDialog } from '@/features/create-work-order';
import { CustomerDialog } from '@/features/manage-customer';
import { apiBaseUrl } from '@/shared/config/api';
import { routePaths } from '@/shared/config/routes';
import { useCanManage, useWorkspace } from '@/shared/model/workspace';
import { DirectoryTable } from '@/shared/ui/directory-table';
import { Icon } from '@/shared/ui/icon';
import { Pagination } from '@/shared/ui/pagination';

import { columns, customerDirectory } from '../model/directory';
import { CustomerRow } from './CustomerRow';

type Selection =
  | { action: 'add' }
  | { action: 'edit' | 'delete' | 'order'; customer: Customer };

export function CustomersPage() {
  const canManage = useCanManage();
  const workspace = useWorkspace();
  const { data = [], isLoading, isError, refetch } = useCustomers();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [selection, setSelection] = useState<Selection | null>(null);
  const close = () => setSelection(null);
  const { rows, pagination, sort, descending } = customerDirectory(
    data,
    params,
  );
  function change(values: Record<string, string>) {
    const next = new URLSearchParams(params);
    if (!('page' in values)) next.delete('page');
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: !('page' in values), preventScrollReset: true });
  }

  return (
    <div className="directory customers">
      <div className="record-heading">
        <div>
          <h1>Customers</h1>
          <p>Manage customer records, vehicles and service activity.</p>
        </div>
        {canManage && (
          <button
            type="button"
            className="record-button record-button--primary"
            aria-haspopup="dialog"
            disabled={!workspace && !apiBaseUrl}
            onClick={() => setSelection({ action: 'add' })}
          >
            <Icon name="plus" />
            Add Customer
          </button>
        )}
      </div>
      <section
        className="record-panel"
        aria-label="Customer directory"
        aria-busy={isLoading}
      >
        <div className="customers__toolbar">
          <h2>
            Customer Directory{' '}
            <span aria-live="polite">{pagination.total}</span>
          </h2>
          <input
            type="search"
            aria-label="Search name, phone or email"
            placeholder="Search name, phone or email"
            value={params.get('q') ?? ''}
            onChange={(event) => change({ q: event.target.value })}
          />
        </div>
        {isLoading ? (
          <p className="record-message" role="status">
            Loading customers…
          </p>
        ) : isError ? (
          <div className="record-message" role="alert">
            Unable to load customers.
            <button
              className="record-button"
              type="button"
              onClick={() => refetch()}
            >
              Try again
            </button>
          </div>
        ) : !rows.length ? (
          <p role="status" className="record-message">
            {data.length
              ? 'No customers match your search.'
              : 'No customers yet.'}
          </p>
        ) : (
          <>
            <DirectoryTable
              label="Customers"
              columns={columns}
              sort={sort}
              descending={descending}
              change={change}
            >
              {rows.map((customer) => (
                <CustomerRow
                  key={customer.id}
                  customer={customer}
                  onAction={(action) => setSelection({ action, customer })}
                />
              ))}
            </DirectoryTable>
            <Pagination
              label="Customer pagination"
              {...pagination}
              onPageChange={(page) =>
                change({ page: page === 1 ? '' : String(page) })
              }
            />
          </>
        )}
      </section>
      {canManage &&
        selection &&
        (selection.action === 'add' ? (
          <CustomerDialog
            action="add"
            onClose={close}
            onAdded={(customer) =>
              navigate(
                generatePath(routePaths.customerDetails, { id: customer.id }),
              )
            }
          />
        ) : selection.action === 'order' ? (
          <CustomerOrderDialog customer={selection.customer} onClose={close} />
        ) : (
          <CustomerDialog
            customer={selection.customer}
            action={selection.action}
            onClose={close}
          />
        ))}
    </div>
  );
}
