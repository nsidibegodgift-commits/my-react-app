import { useState, useEffect, useMemo } from 'react';
import { STORAGE_KEYS } from '../config/constants.js';
import { getTheme } from '../utils/theme.js';

export function useTheme() {
  const [themeMode, setThemeMode] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.themeMode) || 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.themeMode, themeMode);
    } catch {}
  }, [themeMode]);

  const theme = useMemo(() => getTheme(themeMode), [themeMode]);
  const toggleTheme = () => setThemeMode((m) => (m === 'dark' ? 'light' : 'dark'));

  return { themeMode, theme, toggleTheme };
}