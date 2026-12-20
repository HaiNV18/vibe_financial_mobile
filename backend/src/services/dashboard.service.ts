import { CacheMeta, DashboardData, DashboardModuleError } from '../types/market';
import { getFxMarketData } from './fx.service';
import { getGoldMarketData } from './gold.service';
import { getStocksMarketData } from './stocks.service';

export interface DashboardResult {
  data: DashboardData;
  cache: CacheMeta;
  warning?: string;
}

export async function getDashboardSummary(forceRefresh = false): Promise<DashboardResult> {
  const [goldRes, fxRes, stocksRes] = await Promise.allSettled([
    getGoldMarketData({ forceRefresh }),
    getFxMarketData(forceRefresh),
    getStocksMarketData(forceRefresh),
  ]);

  const errors: DashboardModuleError[] = [];
  const warnings: string[] = [];
  const cacheMetas: CacheMeta[] = [];

  let gold = null;
  if (goldRes.status === 'fulfilled') {
    gold = goldRes.value.data;
    cacheMetas.push(goldRes.value.cache);
    if (goldRes.value.warning) warnings.push(goldRes.value.warning);
  } else {
    errors.push({
      module: 'gold',
      message:
        goldRes.reason instanceof Error
          ? goldRes.reason.message
          : 'Không thể tải dữ liệu giá vàng',
    });
  }

  let fx = null;
  if (fxRes.status === 'fulfilled') {
    fx = fxRes.value.data;
    cacheMetas.push(fxRes.value.cache);
    if (fxRes.value.warning) warnings.push(fxRes.value.warning);
  } else {
    errors.push({
      module: 'fx',
      message:
        fxRes.reason instanceof Error
          ? fxRes.reason.message
          : 'Không thể tải dữ liệu tỷ giá ngoại tệ',
    });
  }

  let stocks = null;
  if (stocksRes.status === 'fulfilled') {
    stocks = stocksRes.value.data;
    cacheMetas.push(stocksRes.value.cache);
    if (stocksRes.value.warning) warnings.push(stocksRes.value.warning);
  } else {
    errors.push({
      module: 'stocks',
      message:
        stocksRes.reason instanceof Error
          ? stocksRes.reason.message
          : 'Không thể tải dữ liệu chứng khoán',
    });
  }

  const nowIso = new Date().toISOString();
  const hasStale = cacheMetas.some((c) => c.status === 'STALE');
  const allHit = cacheMetas.length > 0 && cacheMetas.every((c) => c.status === 'HIT');

  const combinedCache: CacheMeta = {
    status: hasStale ? 'STALE' : allHit ? 'HIT' : 'MISS',
    cachedAt: cacheMetas[0]?.cachedAt ?? nowIso,
    expiresAt: cacheMetas[0]?.expiresAt ?? nowIso,
    ageSeconds:
      cacheMetas.length > 0 ? Math.max(...cacheMetas.map((c) => c.ageSeconds)) : 0,
  };

  return {
    data: {
      gold,
      fx,
      stocks,
      errors,
      updatedAt: nowIso,
    },
    cache: combinedCache,
    warning: warnings.length > 0 ? warnings.join(' | ') : undefined,
  };
}
