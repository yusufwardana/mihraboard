/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Supabase client for the Mihrab Connect Board.
 * Reads the project URL + publishable (anon) key from Vite env vars only.
 * Never put the service_role / secret key here — the anon key is safe for
 * the browser because every table has RLS enabled (anon: SELECT only).
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as
  | string
  | undefined;

/** True only when both env vars are set. The board falls back to the
 *  hardcoded DEFAULT_BOARD_CONFIG when this is false (offline / no env). */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

/** Null when the env vars are missing — callers must handle that case. */
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl as string, supabaseAnonKey as string)
  : null;
