import dotenv from 'dotenv';

dotenv.config();

const parseNumber = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const env = {
  port: parseNumber(process.env.PORT, 4000),
  host: process.env.HOST || '0.0.0.0',
  nodeEnv: process.env.NODE_ENV || 'development',
  igoldApiUrl:
    process.env.IGOLD_API_URL || 'https://api.igoldvn.com/api/v1/public/prices/latest',
  frankfurterBaseUrl:
    process.env.FRANKFURTER_API_BASE_URL || 'https://api.frankfurter.dev/v2',
  goldCacheTtlMs: parseNumber(process.env.GOLD_CACHE_TTL_MS, 60_000),
  goldStaleTtlMs: parseNumber(process.env.GOLD_STALE_TTL_MS, 900_000),
  fxCacheTtlMs: parseNumber(process.env.FX_CACHE_TTL_MS, 300_000),
  fxStaleTtlMs: parseNumber(process.env.FX_STALE_TTL_MS, 3_600_000),
  stocksCacheTtlMs: parseNumber(process.env.STOCKS_CACHE_TTL_MS, 60_000),
  httpTimeoutMs: parseNumber(process.env.HTTP_TIMEOUT_MS, 10_000),
};
