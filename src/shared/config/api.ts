export const mocksEnabled =
  import.meta.env.DEV && import.meta.env.VITE_ENABLE_MSW !== 'false';

export const apiBaseUrl: string | undefined = mocksEnabled
  ? '/api'
  : import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '');
