import { useState, useCallback } from 'react';

export function useToast() {
  const [toastMessage, setToastMessage] = useState(null);

  const triggerToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((prev) => (prev === msg ? null : prev)), 3600);
  }, []);

  return { toastMessage, triggerToast };
}