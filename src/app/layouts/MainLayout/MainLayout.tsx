import './MainLayout.scss';

import { Outlet } from 'react-router';

import { Header } from '@/widgets/header';
import { Sidebar } from '@/widgets/sidebar';

export function MainLayout() {
  return (
    <div className="main-layout">
      <a className="main-layout__skip-link" href="#main-content">
        Skip to content
      </a>
      <Sidebar />
      <div className="main-layout__body">
        <Header />
        <main className="main-layout__content" id="main-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
