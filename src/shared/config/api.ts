const configured = Boolean(
  import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
);
const mockSetting = import.meta.env.VITE_ENABLE_MSW;
export const mocksEnabled =
  import.meta.env.DEV &&
  (mockSetting === 'true' || (!configured && mockSetting !== 'false'));
export const supabaseEnabled = configured && !mocksEnabled;

export const apiBaseUrl: string | undefined = mocksEnabled
  ? '/api'
  : supabaseEnabled
    ? undefined
    : import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '');
