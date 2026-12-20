import { env } from '../config/env';
import {
  FxBaseCurrency,
  FxHistoryPoint,
  FxMarketData,
  FxRateItem,
} from '../types/market';
import { CacheResult, marketCache } from './cache.service';
import { getFreeMarketUsdFromIGold } from './gold.service';
import { fetchJsonWithRetry, UpstreamApiError } from './http.service';

interface FrankfurterV2RateRow {
  date: string;
  base: string;
  quote: string;
  rate: number;
}

interface CurrencyConfig {
  base: FxBaseCurrency;
  name: string;
  symbol: string;
}

const TRACKED_CURRENCIES: CurrencyConfig[] = [
  { base: 'USD', name: 'Đô la Mỹ', symbol: '$' },
  { base: 'EUR', name: 'Euro', symbol: '€' },
  { base: 'JPY', name: 'Yên Nhật', symbol: '¥' },
];

const FX_CACHE_KEY = 'market:fx:vnd';

function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function normalizeRows(raw: FrankfurterV2RateRow | FrankfurterV2RateRow[]): FrankfurterV2RateRow[] {
  const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
  return list
    .filter((row) => row && typeof row.rate === 'number' && typeof row.date === 'string')
    .sort((a, b) => a.date.localeCompare(b.date));
}

async function fetchCurrencyPair(config: CurrencyConfig): Promise<FxRateItem> {
  const today = new Date();
  const fromDate = new Date(today.getTime() - 14 * 24 * 60 * 60 * 1000);

  const historyUrl = `${env.frankfurterBaseUrl}/rates?base=${config.base}&quotes=VND&from=${formatIsoDate(fromDate)}&to=${formatIsoDate(today)}`;
  const latestUrl = `${env.frankfurterBaseUrl}/rates?base=${config.base}&quotes=VND`;

  let rows: FrankfurterV2RateRow[] = [];

  try {
    const rawHistory = await fetchJsonWithRetry<FrankfurterV2RateRow | FrankfurterV2RateRow[]>(
      historyUrl,
      { retries: 1 }
    );
    rows = normalizeRows(rawHistory);
  } catch {
    // Fallback to latest endpoint if historical range fails
    rows = [];
  }

  if (rows.length === 0) {
    const rawLatest = await fetchJsonWithRetry<FrankfurterV2RateRow | FrankfurterV2RateRow[]>(
      latestUrl
    );
    rows = normalizeRows(rawLatest);
  }

  if (rows.length === 0) {
    throw new UpstreamApiError(
      `No FX rate returned for ${config.base}/VND from Frankfurter API`,
      502,
      latestUrl
    );
  }

  const latest = rows[rows.length - 1];
  const previous = rows.length >= 2 ? rows[rows.length - 2] : null;
  const change = previous ? Number((latest.rate - previous.rate).toFixed(2)) : 0;
  const changePercent =
    previous && previous.rate > 0
      ? Number((((latest.rate - previous.rate) / previous.rate) * 100).toFixed(2))
      : 0;

  const recentHistory: FxHistoryPoint[] = rows.slice(-10).map((row) => ({
    date: row.date,
    rate: row.rate,
  }));

  const ratesValues = recentHistory.map((p) => p.rate);

  return {
    pair: `${config.base}/VND`,
    base: config.base,
    quote: 'VND',
    name: config.name,
    symbol: config.symbol,
    rate: latest.rate,
    previousRate: previous?.rate ?? null,
    change,
    changePercent,
    date: latest.date,
    highRange: Math.max(...ratesValues),
    lowRange: Math.min(...ratesValues),
    history: recentHistory,
  };
}

export async function getFxMarketData(
  forceRefresh = false
): Promise<CacheResult<FxMarketData>> {
  return marketCache.getOrFetch<FxMarketData>(
    FX_CACHE_KEY,
    async () => {
      const [rateResults, freeMarketUsd] = await Promise.all([
        Promise.all(TRACKED_CURRENCIES.map((cfg) => fetchCurrencyPair(cfg))),
        getFreeMarketUsdFromIGold(),
      ]);

      return {
        rates: rateResults,
        freeMarketUsd,
        updatedAt: new Date().toISOString(),
      };
    },
    {
      freshTtlMs: env.fxCacheTtlMs,
      staleTtlMs: env.fxStaleTtlMs,
      forceRefresh,
    }
  );
}

export async function convertFxAmount(params: {
  amount: number;
  from: string;
  to: string;
}): Promise<{
  amount: number;
  from: string;
  to: string;
  rate: number;
  converted: number;
  date: string;
}> {
  const from = params.from.toUpperCase();
  const to = params.to.toUpperCase();
  const amount = params.amount;

  const fxResult = await getFxMarketData(false);
  const vndPerUnit: Record<string, { rate: number; date: string }> = {
    VND: { rate: 1, date: fxResult.data.rates[0]?.date || formatIsoDate(new Date()) },
  };

  for (const item of fxResult.data.rates) {
    vndPerUnit[item.base] = { rate: item.rate, date: item.date };
  }

  const fromEntry = vndPerUnit[from];
  const toEntry = vndPerUnit[to];

  if (!fromEntry || !toEntry) {
    throw new UpstreamApiError(
      `Unsupported currency pair ${from}/${to}. Supported: VND, USD, EUR, JPY.`,
      400,
      'internal://fx/convert'
    );
  }

  const crossRate = fromEntry.rate / toEntry.rate;
  const converted = Number((amount * crossRate).toFixed(to === 'VND' ? 0 : 4));

  return {
    amount,
    from,
    to,
    rate: Number(crossRate.toFixed(6)),
    converted,
    date: fromEntry.date,
  };
}
