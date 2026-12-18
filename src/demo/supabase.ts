// Remplace src/lib/supabase.ts dans la démo (voir vite.demo.config.ts) : client local, aucun appel réseau.
import type { createClient } from '@supabase/supabase-js';
import { demoClient } from './demoClient';

export const isConfigured = true;
export const SCHEMA = 'cap_emploi';
export const supabase = demoClient as unknown as ReturnType<typeof createClient>;

export function unwrap<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}
