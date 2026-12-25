import './MainLayout.scss';

import { useState } from 'react';
import { Outlet } from 'react-router';

import { Header } from '@/widgets/header';
import { Sidebar } from '@/widgets/sidebar';

export function MainLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  return (
    <div className="main-layout">
      <a className="main-layout__skip-link" href="#main-content">
        Skip to content
      </a>
      <Sidebar collapsed={sidebarCollapsed} />
      <div className="main-layout__body">
        <Header
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed((collapsed) => !collapsed)}
        />
        <main className="main-layout__content" id="main-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
