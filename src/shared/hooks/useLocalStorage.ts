import { useEffect, useState } from 'react';
import { storage } from '@/shared/lib/storage';

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    const raw = storage.get(key);
    if (raw === null) return initialValue;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    storage.set(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
}
