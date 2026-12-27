import { QueryClient } from '@tanstack/react-query';
export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { staleTime: 60_000, retry: 1 },
      // Surface a failed save immediately instead of replaying it after a
      // reconnect, when the account or the selected workshop may have changed.
      mutations: { retry: 0, networkMode: 'always' },
    },
  });
