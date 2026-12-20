import { env } from '../config/env';
import {
  FreeMarketUsdItem,
  GoldBrand,
  GoldCategory,
  GoldMarketData,
  GoldPriceItem,
} from '../types/market';
import { CacheResult, marketCache } from './cache.service';
import { fetchJsonWithRetry, UpstreamApiError } from './http.service';

interface IGoldRawPrice {
  id: string;
  kind: string;
  name: string;
  currency: string;
  unit: string;
  source: string;
  branch: string;
  buy: number | null;
  sell: number | null;
  publishedAt: string;
  change?: {
    sell: number | null;
    sellPercent: number | null;
    buy: number | null;
    buyPercent: number | null;
  };
}

interface IGoldApiResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data?: {
    version?: string;
    prices?: IGoldRawPrice[];
    unavailable?: unknown[];
  };
  timestamp?: string;
}

const IGOLD_RAW_CACHE_KEY = 'upstream:igold:latest';

const BRAND_MAP: Record<string, { brand: GoldBrand; label: string; priority: number }> = {
  sjc: { brand: 'SJC', label: 'SJC', priority: 1 },
  doji: { brand: 'DOJI', label: 'DOJI', priority: 2 },
  pnj: { brand: 'PNJ', label: 'PNJ', priority: 3 },
  btmc: { brand: 'BTMC', label: 'Bảo Tín Minh Châu', priority: 4 },
  phuquy: { brand: 'PHUQUY', label: 'Phú Quý', priority: 5 },
  mihong: { brand: 'MIHONG', label: 'Mi Hồng', priority: 6 },
};

const BRANCH_LABELS: Record<string, string> = {
  'ho-chi-minh': 'TP.HCM',
  'ha-noi': 'Hà Nội',
  'da-nang': 'Đà Nẵng',
  'toan-quoc': 'Toàn quốc',
};

const PRIMARY_BRANDS = new Set<GoldBrand>(['SJC', 'DOJI', 'PNJ']);

function detectCategory(item: IGoldRawPrice): GoldCategory {
  const haystack = `${item.id} ${item.name}`.toLowerCase();
  if (haystack.includes('ring') || haystack.includes('nhẫn')) {
    return 'ring';
  }
  if (haystack.includes('bar') || haystack.includes('miếng') || haystack.includes('sjc')) {
    return 'bar';
  }
  return 'other';
}

function buildShortName(brand: GoldBrand, category: GoldCategory, fallback: string): string {
  if (category === 'bar') {
    return brand === 'SJC' ? 'Vàng miếng SJC 1L' : `Vàng miếng SJC (${brand})`;
  }
  if (category === 'ring') {
    return `Vàng nhẫn 9999 ${brand}`;
  }
  return fallback;
}

function isGoldMetal(item: IGoldRawPrice): boolean {
  if (item.kind !== 'metal') return false;
  const haystack = `${item.id} ${item.name}`.toLowerCase();
  if (haystack.includes('silver') || haystack.includes('bạc')) return false;
  return typeof item.buy === 'number' && typeof item.sell === 'number' && item.sell > 0;
}

export async function fetchIGoldRaw(
  forceRefresh = false
): Promise<CacheResult<IGoldApiResponse>> {
  return marketCache.getOrFetch<IGoldApiResponse>(
    IGOLD_RAW_CACHE_KEY,
    async () => {
      const payload = await fetchJsonWithRetry<IGoldApiResponse>(env.igoldApiUrl);
      if (!payload || !payload.data || !Array.isArray(payload.data.prices)) {
        throw new UpstreamApiError('Invalid response schema from iGold VN API', 502, env.igoldApiUrl);
      }
      return payload;
    },
    {
      freshTtlMs: env.goldCacheTtlMs,
      staleTtlMs: env.goldStaleTtlMs,
      forceRefresh,
    }
  );
}

export async function getGoldMarketData(options?: {
  brand?: string;
  category?: string;
  forceRefresh?: boolean;
}): Promise<CacheResult<GoldMarketData>> {
  const rawResult = await fetchIGoldRaw(Boolean(options?.forceRefresh));
  const rawPrices = rawResult.data.data?.prices ?? [];

  const normalized: GoldPriceItem[] = rawPrices
    .filter(isGoldMetal)
    .map((item) => {
      const brandKey = (item.source || '').toLowerCase();
      const brandMeta = BRAND_MAP[brandKey] ?? {
        brand: 'OTHER' as GoldBrand,
        label: item.source.toUpperCase(),
        priority: 99,
      };
      const category = detectCategory(item);
      const buy = item.buy ?? 0;
      const sell = item.sell ?? 0;
      const spread = Math.max(0, sell - buy);
      const spreadPercent = buy > 0 ? Number(((spread / buy) * 100).toFixed(2)) : 0;

      return {
        id: item.id,
        name: item.name,
        shortName: buildShortName(brandMeta.brand, category, item.name),
        brand: brandMeta.brand,
        brandLabel: brandMeta.label,
        category,
        categoryLabel: category === 'bar' ? 'Vàng miếng' : category === 'ring' ? 'Vàng nhẫn' : 'Khác',
        branch: item.branch || 'toan-quoc',
        branchLabel: BRANCH_LABELS[item.branch] || item.branch || 'Toàn quốc',
        currency: item.currency || 'VND',
        unit: item.unit || 'luong',
        buy,
        sell,
        spread,
        spreadPercent,
        change: {
          buy: item.change?.buy ?? 0,
          buyPercent: item.change?.buyPercent ?? 0,
          sell: item.change?.sell ?? 0,
          sellPercent: item.change?.sellPercent ?? 0,
        },
        publishedAt: item.publishedAt,
        isPrimaryBrand: PRIMARY_BRANDS.has(brandMeta.brand),
      };
    })
    .sort((a, b) => {
      const prioA = BRAND_MAP[a.brand.toLowerCase()]?.priority ?? 99;
      const prioB = BRAND_MAP[b.brand.toLowerCase()]?.priority ?? 99;
      if (prioA !== prioB) return prioA - prioB;
      if (a.category !== b.category) {
        return a.category === 'bar' ? -1 : 1;
      }
      return b.sell - a.sell;
    });

  // Featured: primary SJC, DOJI, PNJ products (preferring bar first, then ring)
  const featured = normalized.filter((item) => item.isPrimaryBrand);

  // Optional query filters
  let filteredItems = normalized;
  if (options?.brand && options.brand.toUpperCase() !== 'ALL') {
    const targetBrand = options.brand.toUpperCase();
    filteredItems = filteredItems.filter((item) => item.brand === targetBrand);
  }
  if (options?.category && options.category.toLowerCase() !== 'all') {
    const targetCat = options.category.toLowerCase();
    filteredItems = filteredItems.filter((item) => item.category === targetCat);
  }

  const sjcBar = normalized.find((i) => i.brand === 'SJC' && i.category === 'bar') ?? normalized[0];
  const allSells = normalized.map((i) => i.sell);
  const allBuys = normalized.map((i) => i.buy);
  const avgSpread =
    normalized.length > 0
      ? Math.round(normalized.reduce((acc, i) => acc + i.spread, 0) / normalized.length)
      : 0;

  return {
    data: {
      featured,
      items: filteredItems,
      summary: {
        sjcBarBuy: sjcBar?.buy ?? null,
        sjcBarSell: sjcBar?.sell ?? null,
        sjcBarChangeSell: sjcBar?.change.sell ?? 0,
        sjcBarChangePercent: sjcBar?.change.sellPercent ?? 0,
        highestSell: allSells.length > 0 ? Math.max(...allSells) : null,
        lowestBuy: allBuys.length > 0 ? Math.min(...allBuys) : null,
        averageSpread: avgSpread,
        totalItems: normalized.length,
        updatedAt: rawResult.data.timestamp || new Date().toISOString(),
      },
    },
    cache: rawResult.cache,
    warning: rawResult.warning,
  };
}

export async function getFreeMarketUsdFromIGold(): Promise<FreeMarketUsdItem | null> {
  try {
    const rawResult = await fetchIGoldRaw(false);
    const usd = rawResult.data.data?.prices?.find(
      (item) => item.id === 'usd-free-market' || (item.kind === 'fx' && item.unit === 'usd')
    );

    if (!usd || typeof usd.buy !== 'number' || typeof usd.sell !== 'number') {
      return null;
    }

    return {
      name: usd.name || 'USD thị trường tự do',
      buy: usd.buy,
      sell: usd.sell,
      spread: Math.max(0, usd.sell - usd.buy),
      changeBuy: usd.change?.buy ?? 0,
      changeSell: usd.change?.sell ?? 0,
      changePercent: usd.change?.sellPercent ?? 0,
      publishedAt: usd.publishedAt,
    };
  } catch {
    // Non-critical enrichment for FX tab
    return null;
  }
}
