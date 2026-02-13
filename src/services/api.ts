import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

// Supabase client is only initialized if env vars are present
export const supabase =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey)
    : null;

/** Check if backend is configured */
export function isBackendAvailable(): boolean {
  return supabase !== null;
}

/** Call a Supabase edge function */
export async function callFunction<T>(
  name: string,
  options: {
    method?: 'GET' | 'POST';
    body?: unknown;
    params?: Record<string, string>;
  } = {},
): Promise<T> {
  if (!supabase) {
    throw new Error('Backend not configured');
  }

  const { method = 'GET', body, params } = options;

  const url = new URL(
    `${supabaseUrl}/functions/v1/${name}`,
  );
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }
  }

  const response = await fetch(url.toString(), {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${supabaseKey}`,
      apikey: supabaseKey,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}
