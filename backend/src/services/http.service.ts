import { env } from '../config/env';

export class UpstreamApiError extends Error {
  readonly statusCode: number;
  readonly upstreamUrl: string;

  constructor(message: string, statusCode: number, upstreamUrl: string) {
    super(message);
    this.name = 'UpstreamApiError';
    this.statusCode = statusCode;
    this.upstreamUrl = upstreamUrl;
  }
}

interface FetchJsonOptions {
  timeoutMs?: number;
  retries?: number;
  headers?: Record<string, string>;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fetchJsonWithRetry<T>(
  url: string,
  options: FetchJsonOptions = {}
): Promise<T> {
  const timeoutMs = options.timeoutMs ?? env.httpTimeoutMs;
  const maxRetries = options.retries ?? 2;
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'User-Agent': 'VN-Finance-Pulse-Server/1.0',
          ...options.headers,
        },
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (!response.ok) {
        const errorText = await response.text().catch(() => '');
        const upstreamError = new UpstreamApiError(
          `Upstream responded with HTTP ${response.status}${errorText ? `: ${errorText.slice(0, 120)}` : ''}`,
          response.status >= 500 ? 502 : response.status,
          url
        );

        // Retry only on 5xx or 429 rate-limit
        if ((response.status >= 500 || response.status === 429) && attempt < maxRetries) {
          lastError = upstreamError;
          await delay(300 * (attempt + 1));
          continue;
        }
        throw upstreamError;
      }

      return (await response.json()) as T;
    } catch (error) {
      clearTimeout(timer);
      lastError = error;

      if (error instanceof UpstreamApiError && error.statusCode < 500 && error.statusCode !== 429) {
        throw error;
      }

      if (attempt < maxRetries) {
        await delay(300 * (attempt + 1));
        continue;
      }
    }
  }

  if (lastError instanceof UpstreamApiError) {
    throw lastError;
  }

  const isTimeout =
    lastError instanceof Error &&
    (lastError.name === 'AbortError' || lastError.message.toLowerCase().includes('abort'));

  throw new UpstreamApiError(
    isTimeout
      ? `Timeout after ${timeoutMs}ms calling upstream API`
      : lastError instanceof Error
        ? lastError.message
        : 'Failed to reach upstream API',
    isTimeout ? 504 : 502,
    url
  );
}
