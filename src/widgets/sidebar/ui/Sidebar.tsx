import './Sidebar.scss';

import { Link, NavLink } from 'react-router';

import { useWorkshopStore } from '@/entities/workshop';
import { routePaths } from '@/shared/config/routes';
import { useUiStore } from '@/shared/model/useUiStore';
import { useWorkspace } from '@/shared/model/workspace';
import { Icon } from '@/shared/ui/icon';

import { navigationGroups } from '../config/navigation';

export function Sidebar() {
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const workspace = useWorkspace();
  const localName = useWorkshopStore((state) => state.workshop.name);
  const workshopName = workspace?.name ?? localName;
  return (
    <aside
      id="sidebar"
      className={`sidebar${collapsed ? ' sidebar--collapsed' : ''}`}
      aria-label="Sidebar"
    >
      <Link
        className="sidebar__brand"
        to={routePaths.dashboard}
        aria-label="GarageOS dashboard"
      >
        <span className="sidebar__brand-icon">
          <Icon name="shield" />
        </span>
        <span className="sidebar__wordmark">
          Garage<span className="sidebar__wordmark-accent">OS</span>
        </span>
      </Link>

      <nav className="sidebar__navigation" aria-label="Main navigation">
        {navigationGroups.map((group) => (
          <div className="sidebar__group" key={group.label}>
            <p className="sidebar__group-title">{group.label}</p>
            <ul className="sidebar__list">
              {group.items.map(({ label, to, icon, end }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    title={label}
                    aria-label={label}
                    className={({ isActive }) =>
                      `sidebar__link${isActive ? ' sidebar__link--active' : ''}`
                    }
                  >
                    <Icon name={icon} className="sidebar__link-icon" />
                    <span className="sidebar__link-label">{label}</span>
                    <span
                      className="sidebar__active-indicator"
                      aria-hidden="true"
                    />
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div
        className="sidebar__workspace"
        role="group"
        aria-label={workshopName + ' shop workspace'}
        title={workshopName}
      >
        <span className="sidebar__workspace-icon">
          <Icon name="warehouse" />
        </span>
        <div className="sidebar__workspace-details">
          <p className="sidebar__workspace-name">{workshopName}</p>
          <p className="sidebar__workspace-description">
            {workspace
              ? workspace.role[0]?.toUpperCase() + workspace.role.slice(1)
              : 'Shop workspace'}
          </p>
        </div>
      </div>
    </aside>
  );
}
