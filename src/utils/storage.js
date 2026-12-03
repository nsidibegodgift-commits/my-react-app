export function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

// read -> change -> write back (used when no Supabase key is set)
export function updateLocalCollection(key, updater) {
  const current = readJSON(key, []);
  const next = typeof updater === 'function' ? updater(current) : updater;
  writeJSON(key, next);
  return next;
}