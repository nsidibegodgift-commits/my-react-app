
import { createClient as createSupabaseClient } from '@supabase/supabase-js';

let supabaseInstance = null;
let currentUrl = null;
let currentKey = null;

export function createClient(supabaseUrl, supabaseKey) {
  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      'Supabase URL and publishable key are required.'
    );
  }

  // REUSE THE EXISTING CLIENT
  if (
    supabaseInstance &&
    currentUrl === supabaseUrl &&
    currentKey === supabaseKey
  ) {
    return supabaseInstance;
  }

  // CREATE CLIENT
  supabaseInstance = createSupabaseClient(
    supabaseUrl,
    supabaseKey,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    }
  );

  currentUrl = supabaseUrl;
  currentKey = supabaseKey;

  return supabaseInstance;
}
