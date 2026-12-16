import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useRequiredContext } from '@/shared/hooks';
import type { StoredValue } from '@/shared/lib/storage';
import type { Settings } from '../types';

interface SettingsContextValue {
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

interface SettingsProviderProps {
  store: StoredValue<Settings>;
  children: ReactNode;
}

export function SettingsProvider({ store, children }: SettingsProviderProps) {
  const [settings, setSettings] = useState(() => store.read());

  const updateSettings = useCallback(
    (patch: Partial<Settings>) => setSettings((current) => ({ ...current, ...patch })),
    [],
  );

  useEffect(() => store.write(settings), [store, settings]);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
  }, [settings.theme]);

  const value = useMemo(() => ({ settings, updateSettings }), [settings, updateSettings]);
  return <SettingsContext value={value}>{children}</SettingsContext>;
}

export const useSettings = () => useRequiredContext(SettingsContext, 'SettingsProvider');
