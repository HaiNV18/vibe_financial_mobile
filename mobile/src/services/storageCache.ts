import AsyncStorage from '@react-native-async-storage/async-storage';

const CACHE_PREFIX = '@vn_finance_cache:';

export interface StoredCacheRecord<T> {
  data: T;
  savedAt: string;
  source?: string;
}

export async function readLocalCache<T>(key: string): Promise<StoredCacheRecord<T> | null> {
  try {
    const raw = await AsyncStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return null;
    return JSON.parse(raw) as StoredCacheRecord<T>;
  } catch {
    return null;
  }
}

export async function writeLocalCache<T>(
  key: string,
  data: T,
  source?: string
): Promise<void> {
  try {
    const record: StoredCacheRecord<T> = {
      data,
      savedAt: new Date().toISOString(),
      source,
    };
    await AsyncStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(record));
  } catch {
    // Ignore storage quota errors silently
  }
}

export async function clearAllLocalCache(): Promise<number> {
  const keys = await AsyncStorage.getAllKeys();
  const cacheKeys = keys.filter((k) => k.startsWith(CACHE_PREFIX));
  if (cacheKeys.length > 0) {
    await AsyncStorage.multiRemove(cacheKeys);
  }
  return cacheKeys.length;
}
