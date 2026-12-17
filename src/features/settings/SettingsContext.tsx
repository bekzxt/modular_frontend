import { createContext, type ReactNode, useContext, useEffect, useMemo } from 'react';
import { setMockFailRate } from '@/shared/api/mock/server';
import { useLocalStorage } from '@/shared/hooks/useLocalStorage';

export type Theme = 'light' | 'dark';

interface SettingsContextValue {
  theme: Theme;
  simulateErrors: boolean;
  setTheme: (theme: Theme) => void;
  setSimulateErrors: (value: boolean) => void;
}

// UI preferences are kept in Context, not in Redux: they are local to the
// browser, change rarely and no business logic depends on them.
const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useLocalStorage<Theme>('kpi.theme', 'light');
  const [simulateErrors, setSimulateErrors] = useLocalStorage('kpi.simulateErrors', false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    setMockFailRate(simulateErrors ? 0.3 : 0);
  }, [simulateErrors]);

  const value = useMemo(
    () => ({ theme, simulateErrors, setTheme, setSimulateErrors }),
    [theme, simulateErrors, setTheme, setSimulateErrors],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside <SettingsProvider>');
  return ctx;
}
