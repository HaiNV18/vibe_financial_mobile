import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useAppSettings } from '../context/AppSettingsContext';
import { readLocalCache, writeLocalCache } from '../services/storageCache';
import { ApiResponse, CacheStatus } from '../types/market';

export interface MarketQueryState<T> {
  data: T | null;
  isInitialLoading: boolean;
  isRefreshing: boolean;
  isFetching: boolean;
  error: string | null;
  warning: string | null;
  cacheStatus: CacheStatus | null;
  source: string | null;
  lastUpdatedAt: string | null;
  refresh: (forceServerRefresh?: boolean) => Promise<void>;
}

/**
 * Production-grade data hook with:
 * - Instant AsyncStorage offline cache hydration
 * - Live API fetch with pull-to-refresh (?refresh=true)
 * - Graceful offline fallback (retains cached data + surfaces error banner)
 * - Battery-aware auto-refresh polling (pauses when app moves to background)
 */
export function useMarketQuery<T>(
  cacheKey: string,
  fetcher: (baseUrl: string, forceRefresh: boolean, signal: AbortSignal) => Promise<ApiResponse<T>>
): MarketQueryState<T> {
  const { apiBaseUrl, refreshIntervalMs, isHydrated } = useAppSettings();
  const [data, setData] = useState<T | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [cacheStatus, setCacheStatus] = useState<CacheStatus | null>(null);
  const [source, setSource] = useState<string | null>(null);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);

  const dataRef = useRef<T | null>(null);
  dataRef.current = data;
  const abortRef = useRef<AbortController | null>(null);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const executeFetch = useCallback(
    async (options?: { forceServerRefresh?: boolean; silent?: boolean }) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const forceServerRefresh = Boolean(options?.forceServerRefresh);
      const silent = Boolean(options?.silent);

      if (!silent) {
        if (dataRef.current) {
          setIsRefreshing(true);
        } else {
          setIsInitialLoading(true);
        }
      }
      setIsFetching(true);

      try {
        const res = await fetcherRef.current(apiBaseUrl, forceServerRefresh, controller.signal);
        if (controller.signal.aborted) return;

        setData(res.data);
        setError(null);
        setWarning(res.meta.warning ?? null);
        setCacheStatus(res.meta.cache?.status ?? 'MISS');
        setSource(res.meta.source);
        setLastUpdatedAt(res.meta.timestamp);

        writeLocalCache(cacheKey, res.data, res.meta.source).catch(() => undefined);
      } catch (err) {
        if (controller.signal.aborted) return;
        const message =
          err instanceof Error ? err.message : 'Không thể tải dữ liệu thị trường';
        setError(message);
        if (dataRef.current) {
          setCacheStatus('LOCAL');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsInitialLoading(false);
          setIsRefreshing(false);
          setIsFetching(false);
        }
      }
    },
    [apiBaseUrl, cacheKey]
  );

  // Hydrate from local cache, then fetch live data
  useEffect(() => {
    if (!isHydrated) return;
    let active = true;

    const bootstrap = async () => {
      const cached = await readLocalCache<T>(cacheKey);
      if (active && cached && !dataRef.current) {
        setData(cached.data);
        setCacheStatus('LOCAL');
        setSource(cached.source ?? 'Bộ nhớ đệm thiết bị');
        setLastUpdatedAt(cached.savedAt);
        setIsInitialLoading(false);
      }
      if (active) {
        await executeFetch({ forceServerRefresh: false, silent: Boolean(cached) });
      }
    };

    bootstrap();

    return () => {
      active = false;
      abortRef.current?.abort();
    };
  }, [cacheKey, executeFetch, isHydrated]);

  // Foreground-only auto-refresh interval
  useEffect(() => {
    if (!isHydrated || refreshIntervalMs <= 0) return;

    let appState: AppStateStatus = (AppState.currentState ?? 'active') as AppStateStatus;
    const sub = AppState.addEventListener('change', (nextState) => {
      const wasBackground = appState !== 'active';
      appState = nextState;
      if (wasBackground && nextState === 'active') {
        executeFetch({ forceServerRefresh: false, silent: true });
      }
    });

    const intervalId = setInterval(() => {
      if (appState === 'active') {
        executeFetch({ forceServerRefresh: false, silent: true });
      }
    }, refreshIntervalMs);

    return () => {
      sub.remove();
      clearInterval(intervalId);
    };
  }, [executeFetch, isHydrated, refreshIntervalMs]);

  const refresh = useCallback(
    async (forceServerRefresh = true) => {
      await executeFetch({ forceServerRefresh, silent: false });
    },
    [executeFetch]
  );

  return {
    data,
    isInitialLoading,
    isRefreshing,
    isFetching,
    error,
    warning,
    cacheStatus,
    source,
    lastUpdatedAt,
    refresh,
  };
}
