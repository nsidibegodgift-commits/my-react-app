import { STORAGE_KEYS } from './constants.js';

export const DEFAULT_SUPABASE_CONFIG = {
  url: import.meta.env.VITE_SUPABASE_URL || 'https://acmhtopjhpzlonbzrvqb.supabase.co',
  anonKey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || ''
};

export function loadSupabaseConfig() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.supabaseConfig);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        url: parsed.url || DEFAULT_SUPABASE_CONFIG.url,
        anonKey: parsed.anonKey || DEFAULT_SUPABASE_CONFIG.anonKey
      };
    }
  } catch {}
  return DEFAULT_SUPABASE_CONFIG;
}

export function saveSupabaseConfig(cfg) {
  try {
    localStorage.setItem(STORAGE_KEYS.supabaseConfig, JSON.stringify(cfg));
  } catch {}
}