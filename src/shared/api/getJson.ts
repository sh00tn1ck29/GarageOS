import { apiBaseUrl } from '@/shared/config/api';

export async function getJson<T>(
  path: string,
  signal: AbortSignal,
): Promise<T> {
  if (!apiBaseUrl) throw new Error('API base URL is missing.');

  const response = await fetch(apiBaseUrl + path, {
    headers: { Accept: 'application/json' },
    signal,
  });
  if (!response.ok) throw new Error(`GET ${path} failed (${response.status})`);
  return response.json();
}
