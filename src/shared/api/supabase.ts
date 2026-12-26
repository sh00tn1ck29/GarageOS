import { createClient } from '@supabase/supabase-js';

import { supabaseEnabled } from '@/shared/config/api';

import type { Database } from './database.types';

// BEFORE INSERT triggers supply the codes and registration date. These
// columns are required in the generated types but cannot be sent by clients.
type Tables = Database['public']['Tables'];
type TriggerInsert<
  T extends keyof Tables,
  K extends keyof Tables[T]['Insert'],
> = Omit<Tables[T], 'Insert'> & { Insert: Omit<Tables[T]['Insert'], K> };
type ClientSchema = Omit<Database, 'public'> & {
  public: Omit<Database['public'], 'Tables'> & {
    Tables: Omit<Tables, 'customers' | 'employees'> & {
      customers: TriggerInsert<'customers', 'code' | 'registered_on'>;
      employees: TriggerInsert<'employees', 'code'>;
    };
  };
};

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
const validUrl =
  url &&
  URL.canParse(url) &&
  (url.startsWith('https://') ||
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/.test(url));
const client =
  supabaseEnabled && validUrl && key?.startsWith('sb_publishable_')
    ? createClient<ClientSchema>(url, key)
    : null;

export function getSupabase() {
  if (!client) throw new Error('Supabase is not configured.');
  return client;
}

export const configurationError = supabaseEnabled && !client;

export function requiredValue<T>(value: T | null | undefined): T {
  if (value == null)
    throw new Error('A required field was missing from the response.');
  return value;
}

// Directory filters and sorting currently run locally. Page through PostgREST
// in a deterministic order so records beyond the first response are included.
export async function fetchAll<T>(
  page: (
    from: number,
    to: number,
  ) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
  signal?: AbortSignal,
): Promise<T[]> {
  const rows: T[] = [];
  const size = 500;
  for (;;) {
    signal?.throwIfAborted();
    const { data, error } = await page(rows.length, rows.length + size - 1);
    if (error) throw new Error(error.message);
    if (!data) throw new Error('Missing list response.');
    rows.push(...data);
    if (data.length < size) return rows;
  }
}
