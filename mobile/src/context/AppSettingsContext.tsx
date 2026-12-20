import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { resolveDefaultApiBaseUrl } from '../config/api';
import { AppTheme, darkTheme, lightTheme, ThemeMode } from '../theme/colors';
import { GoldUnitPreference } from '../types/market';

const SETTINGS_STORAGE_KEY = '@vn_finance_settings:v1';

export type RefreshIntervalMs = 0 | 30000 | 60000 | 300000;

interface PersistedSettings {
  themeMode: ThemeMode;
  goldUnit: GoldUnitPreference;
  refreshIntervalMs: RefreshIntervalMs;
  customApiBaseUrl: string;
}

interface AppSettingsContextValue {
  theme: AppTheme;
  themeMode: ThemeMode;
  goldUnit: GoldUnitPreference;
  refreshIntervalMs: RefreshIntervalMs;
  defaultApiBaseUrl: string;
  customApiBaseUrl: string;
  apiBaseUrl: string;
  isHydrated: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  setGoldUnit: (unit: GoldUnitPreference) => void;
  setRefreshIntervalMs: (interval: RefreshIntervalMs) => void;
  setCustomApiBaseUrl: (url: string) => void;
  resetApiBaseUrl: () => void;
}

const defaultPersisted: PersistedSettings = {
  themeMode: 'dark',
  goldUnit: 'luong',
  refreshIntervalMs: 60000,
  customApiBaseUrl: '',
};

const AppSettingsContext = createContext<AppSettingsContextValue | null>(null);

export const AppSettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const defaultApiBaseUrl = useMemo(() => resolveDefaultApiBaseUrl(), []);
  const [settings, setSettings] = useState<PersistedSettings>(defaultPersisted);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(SETTINGS_STORAGE_KEY)
      .then((raw) => {
        if (!mounted || !raw) return;
        const parsed = JSON.parse(raw) as Partial<PersistedSettings>;
        setSettings((prev) => ({
          ...prev,
          ...parsed,
        }));
      })
      .catch(() => undefined)
      .finally(() => {
        if (mounted) setIsHydrated(true);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const persist = useCallback((updater: (prev: PersistedSettings) => PersistedSettings) => {
    setSettings((prev) => {
      const next = updater(prev);
      AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  }, []);

  const setThemeMode = useCallback(
    (themeMode: ThemeMode) => persist((prev) => ({ ...prev, themeMode })),
    [persist]
  );

  const setGoldUnit = useCallback(
    (goldUnit: GoldUnitPreference) => persist((prev) => ({ ...prev, goldUnit })),
    [persist]
  );

  const setRefreshIntervalMs = useCallback(
    (refreshIntervalMs: RefreshIntervalMs) =>
      persist((prev) => ({ ...prev, refreshIntervalMs })),
    [persist]
  );

  const setCustomApiBaseUrl = useCallback(
    (url: string) =>
      persist((prev) => ({ ...prev, customApiBaseUrl: url.trim().replace(/\/+$/, '') })),
    [persist]
  );

  const resetApiBaseUrl = useCallback(
    () => persist((prev) => ({ ...prev, customApiBaseUrl: '' })),
    [persist]
  );

  const apiBaseUrl = settings.customApiBaseUrl || defaultApiBaseUrl;
  const theme = settings.themeMode === 'dark' ? darkTheme : lightTheme;

  const value = useMemo<AppSettingsContextValue>(
    () => ({
      theme,
      themeMode: settings.themeMode,
      goldUnit: settings.goldUnit,
      refreshIntervalMs: settings.refreshIntervalMs,
      defaultApiBaseUrl,
      customApiBaseUrl: settings.customApiBaseUrl,
      apiBaseUrl,
      isHydrated,
      setThemeMode,
      setGoldUnit,
      setRefreshIntervalMs,
      setCustomApiBaseUrl,
      resetApiBaseUrl,
    }),
    [
      theme,
      settings.themeMode,
      settings.goldUnit,
      settings.refreshIntervalMs,
      defaultApiBaseUrl,
      settings.customApiBaseUrl,
      apiBaseUrl,
      isHydrated,
      setThemeMode,
      setGoldUnit,
      setRefreshIntervalMs,
      setCustomApiBaseUrl,
      resetApiBaseUrl,
    ]
  );

  return <AppSettingsContext.Provider value={value}>{children}</AppSettingsContext.Provider>;
};

export function useAppSettings(): AppSettingsContextValue {
  const ctx = useContext(AppSettingsContext);
  if (!ctx) {
    throw new Error('useAppSettings must be used inside AppSettingsProvider');
  }
  return ctx;
}
