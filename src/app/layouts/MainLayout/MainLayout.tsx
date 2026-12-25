import './MainLayout.scss';

import { Outlet } from 'react-router';
export function MainLayout() {
  return (
    <div className="main-layout">
      {/* Reserved for the future Sidebar widget. */}
      <div className="main-layout__sidebar" />
      <div className="main-layout__body">
        {/* Reserved for the future Header widget. */}
        <div className="main-layout__header" />
        <main className="main-layout__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
