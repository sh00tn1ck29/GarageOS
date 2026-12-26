import './Header.scss';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, matchPath, useLocation } from 'react-router';

import { customerName, useCustomer } from '@/entities/customer';
import { employeeName, useEmployee } from '@/entities/employee';
import { useVehicle, vehicleName } from '@/entities/vehicle';
import { useWorkOrder } from '@/entities/work-order';
import { ThemeToggle } from '@/features/toggle-theme';
import { routePaths } from '@/shared/config/routes';
import { useUiStore } from '@/shared/model/useUiStore';
import { useWorkspaceSession } from '@/shared/model/workspace';
import { Icon } from '@/shared/ui/icon';

import { headerPages } from '../config/pages';

export function Header() {
  const sidebarCollapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const { pathname } = useLocation();
  const page = headerPages.find(({ path }) =>
    matchPath({ path, end: true }, pathname),
  );
  const orderId =
    page?.path === routePaths.orderDetails
      ? matchPath(routePaths.orderDetails, pathname)?.params.id
      : undefined;
  const vehicleId = matchPath(routePaths.vehicleDetails, pathname)?.params.id;
  const session = useWorkspaceSession();
  const { data: order } = useWorkOrder(
    session && orderId !== 'new' ? (orderId ?? '') : '',
  );
  const { data: vehicle } = useVehicle(vehicleId ?? '');
  const customerId = matchPath(routePaths.customerDetails, pathname)?.params.id;
  const { data: customer } = useCustomer(customerId ?? '');
  const employeeId = matchPath(routePaths.employeeDetails, pathname)?.params.id;
  const { data: employee } = useEmployee(employeeId ?? '');
  const parent = headerPages.find(({ path }) => path === page?.parent);
  const searchDialog = useRef<HTMLDialogElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');
  const destinations = headerPages.filter(
    ({ parent, title }) =>
      !parent && title.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const openSearch = useCallback(() => {
    setSearch('');
    if (!searchDialog.current?.open) searchDialog.current?.showModal();
    searchInput.current?.focus();
  }, []);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openSearch();
      }
    }
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [openSearch]);

  const toggleLabel = sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar';

  return (
    <header className="header">
      <div className="header__navigation">
        <button
          className="header__icon-button"
          type="button"
          onClick={toggleSidebar}
          aria-label={toggleLabel}
          title={toggleLabel}
          aria-controls="sidebar"
          aria-expanded={!sidebarCollapsed}
        >
          <Icon name="menu" />
        </button>
        <nav className="header__breadcrumbs" aria-label="Breadcrumbs">
          <ol className="header__breadcrumb-list">
            <li className="header__breadcrumb-group">
              {page?.group ?? 'Workspace'}
            </li>
            {parent && (
              <li className="header__breadcrumb-parent">
                <Icon name="chevronRight" />
                <Link to={parent.path}>{parent.title}</Link>
              </li>
            )}
            <li className="header__breadcrumb-current">
              <Icon name="chevronRight" />
              <span aria-current="page">
                {employee
                  ? employeeName(employee)
                  : customer
                    ? customerName(customer)
                    : vehicle
                      ? vehicleName(vehicle)
                      : orderId
                        ? session
                          ? (order?.orderNumber ?? 'Work order')
                          : '#' + orderId
                        : (page?.title ?? 'Not Found')}
              </span>
            </li>
          </ol>
        </nav>
      </div>

      <div className="header__actions">
        <button
          className="header__search-button"
          type="button"
          onClick={openSearch}
          aria-label="Search workspace"
          aria-haspopup="dialog"
          aria-controls="workspace-search"
          aria-keyshortcuts="Control+k Meta+k"
        >
          <Icon name="search" />
          <span className="header__search-label">Search anything...</span>
          <kbd className="header__shortcut">Ctrl K</kbd>
        </button>
        <ThemeToggle />
        <button
          className="header__icon-button"
          type="button"
          title="Notifications"
          aria-label="Notifications"
          popoverTarget="header-notifications"
        >
          <Icon name="bell" />
        </button>
        <Link
          className="header__avatar"
          to={routePaths.settings}
          aria-label="Open workspace settings"
          title="Workspace settings"
        >
          {session?.userEmail.slice(0, 2).toUpperCase() || 'GO'}
        </Link>
      </div>

      <div
        className="header__notifications"
        id="header-notifications"
        popover="auto"
      >
        <h2 className="header__panel-title">Notifications</h2>
        <p className="header__empty-message">No notifications yet.</p>
      </div>

      <dialog
        className="header__search-dialog"
        id="workspace-search"
        ref={searchDialog}
        aria-labelledby="workspace-search-title"
      >
        <div className="header__dialog-heading">
          <h2 className="header__panel-title" id="workspace-search-title">
            Search workspace
          </h2>
          <button
            className="header__icon-button"
            type="button"
            aria-label="Close search"
            onClick={() => searchDialog.current?.close()}
          >
            <Icon name="close" />
          </button>
        </div>
        <label className="header__search-field">
          <Icon name="search" />
          <input
            ref={searchInput}
            aria-label="Find a page"
            placeholder="Find a page..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <ul className="header__search-results" aria-label="Pages">
          {destinations.map(({ path, title, group }) => (
            <li key={path}>
              <Link
                to={path}
                className="header__search-result"
                onClick={() => searchDialog.current?.close()}
              >
                <span>{title}</span>
                <span className="header__result-group">{group}</span>
              </Link>
            </li>
          ))}
        </ul>
        {destinations.length === 0 && (
          <p className="header__empty-message" role="status">
            No pages found.
          </p>
        )}
      </dialog>
    </header>
  );
}
