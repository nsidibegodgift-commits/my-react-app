import { useState, useMemo, useCallback } from 'react';
import { createClient } from '../lib/supabase.js';
import {
  loadSupabaseConfig,
  saveSupabaseConfig
} from '../config/supabaseConfig.js';

export function useSupabase() {
  const [supabaseConfig, setSupabaseConfig] = useState(
    () => loadSupabaseConfig()
  );

  const supabase = useMemo(() => {
    const url = supabaseConfig?.url?.trim();
    const anonKey = supabaseConfig?.anonKey?.trim();

    if (!url || !anonKey) {
      return null;
    }

    try {
      const parsedUrl = new URL(url);

      if (
        !['http:', 'https:'].includes(parsedUrl.protocol) ||
        parsedUrl.protocol !== 'https:'
      ) {
        return null;
      }

      return createClient(url, anonKey);
    } catch (error) {
      console.error('Supabase configuration error:', error);
      return null;
    }
  }, [supabaseConfig]);

  const saveSupabaseSettings = useCallback((cfg) => {
    const url = cfg?.url?.trim();
    const anonKey = cfg?.anonKey?.trim();

    if (!url || !anonKey) {
      return {
        success: false,
        message: 'Supabase URL and publishable key are required.'
      };
    }

    try {
      const parsedUrl = new URL(url);

      if (parsedUrl.protocol !== 'https:') {
        return {
          success: false,
          message: 'Please enter a valid HTTPS Supabase URL.'
        };
      }

      const updatedConfig = { url, anonKey };

      saveSupabaseConfig(updatedConfig);
      setSupabaseConfig(updatedConfig);

      return {
        success: true,
        message: 'Supabase settings saved successfully.'
      };
    } catch {
      return {
        success: false,
        message: 'Please enter a valid Supabase URL.'
      };
    }
  }, []);

  return {
    supabase,
    supabaseConfig,
    saveSupabaseSettings
  };
}
