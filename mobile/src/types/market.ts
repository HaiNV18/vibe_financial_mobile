export type CacheStatus = 'HIT' | 'MISS' | 'STALE' | 'LOCAL';

export interface CacheMeta {
  status: CacheStatus;
  cachedAt: string;
  expiresAt: string;
  ageSeconds: number;
}

export interface ApiMeta {
  timestamp: string;
  source: string;
  cache: CacheMeta;
  warning?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta: ApiMeta;
}

export type GoldBrand = 'SJC' | 'DOJI' | 'PNJ' | 'BTMC' | 'PHUQUY' | 'MIHONG' | 'OTHER';
export type GoldCategory = 'bar' | 'ring' | 'other';
export type GoldUnitPreference = 'luong' | 'chi';

export interface GoldChange {
  buy: number;
  buyPercent: number;
  sell: number;
  sellPercent: number;
}

export interface GoldPriceItem {
  id: string;
  name: string;
  shortName: string;
  brand: GoldBrand;
  brandLabel: string;
  category: GoldCategory;
  categoryLabel: string;
  branch: string;
  branchLabel: string;
  currency: string;
  unit: string;
  buy: number;
  sell: number;
  spread: number;
  spreadPercent: number;
  change: GoldChange;
  publishedAt: string;
  isPrimaryBrand: boolean;
}

export interface GoldMarketSummary {
  sjcBarBuy: number | null;
  sjcBarSell: number | null;
  sjcBarChangeSell: number;
  sjcBarChangePercent: number;
  highestSell: number | null;
  lowestBuy: number | null;
  averageSpread: number;
  totalItems: number;
  updatedAt: string;
}

export interface GoldMarketData {
  featured: GoldPriceItem[];
  items: GoldPriceItem[];
  summary: GoldMarketSummary;
}

export interface FxHistoryPoint {
  date: string;
  rate: number;
}

export type FxBaseCurrency = 'USD' | 'EUR' | 'JPY';

export interface FxRateItem {
  pair: string;
  base: FxBaseCurrency;
  quote: 'VND';
  name: string;
  symbol: string;
  rate: number;
  previousRate: number | null;
  change: number;
  changePercent: number;
  date: string;
  highRange: number;
  lowRange: number;
  history: FxHistoryPoint[];
}

export interface FreeMarketUsdItem {
  name: string;
  buy: number;
  sell: number;
  spread: number;
  changeBuy: number;
  changeSell: number;
  changePercent: number;
  publishedAt: string;
}

export interface FxMarketData {
  rates: FxRateItem[];
  freeMarketUsd: FreeMarketUsdItem | null;
  updatedAt: string;
}

export interface StockIndexItem {
  code: string;
  name: string;
  value: number;
  change: number;
  changePercent: number;
  volume: string;
  turnoverVndBillion: number;
  advances: number;
  declines: number;
  unchanged: number;
  history: number[];
}

export interface StockWatchItem {
  symbol: string;
  name: string;
  exchange: 'HOSE' | 'HNX' | 'UPCOM';
  sector: string;
  price: number;
  change: number;
  changePercent: number;
  volume: string;
}

export interface StocksMarketData {
  dataMode: 'preview' | 'live';
  provider: string;
  note: string;
  marketStatus: 'OPEN' | 'CLOSED' | 'PRE_OPEN';
  indices: StockIndexItem[];
  watchlist: StockWatchItem[];
  updatedAt: string;
}

export interface DashboardModuleError {
  module: 'gold' | 'fx' | 'stocks';
  message: string;
}

export interface DashboardData {
  gold: GoldMarketData | null;
  fx: FxMarketData | null;
  stocks: StocksMarketData | null;
  errors: DashboardModuleError[];
  updatedAt: string;
}

export interface HealthResponse {
  success: boolean;
  status: string;
  service: string;
  uptimeSeconds: number;
  timestamp: string;
}
