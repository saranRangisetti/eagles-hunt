import { useEffect, useState } from 'react';

export function useDebounced<T>(value: T, ms: number): T | undefined {
  const [v, setV] = useState<T | undefined>(undefined);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}
