import './styles/index.scss';

import { RouterProvider } from 'react-router';

import { QueryProvider } from './providers/query';
import { router } from './providers/router';
export function App() {
  return (
    <QueryProvider>
      <RouterProvider router={router} />
    </QueryProvider>
  );
}
