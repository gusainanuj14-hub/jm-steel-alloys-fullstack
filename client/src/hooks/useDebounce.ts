import { useEffect, useState } from 'react';

/**
 * Debounces a fast-changing value (e.g. a search input) so dependent
 * effects (like an API call) only fire after the user pauses typing.
 */
export function useDebounce<T>(value: T, delayMs = 400): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
