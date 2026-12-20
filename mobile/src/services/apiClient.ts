export class ApiClientError extends Error {
  readonly status?: number;
  readonly isNetworkError: boolean;
  readonly isTimeout: boolean;

  constructor(
    message: string,
    options?: { status?: number; isNetworkError?: boolean; isTimeout?: boolean }
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = options?.status;
    this.isNetworkError = Boolean(options?.isNetworkError);
    this.isTimeout = Boolean(options?.isTimeout);
  }
}

export async function apiRequest<T>(
  baseUrl: string,
  path: string,
  options?: { method?: 'GET' | 'POST'; timeoutMs?: number; signal?: AbortSignal }
): Promise<T> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${cleanBase}${cleanPath}`;
  const timeoutMs = options?.timeoutMs ?? 12_000;

  const controller = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => controller.abort();
  options?.signal?.addEventListener('abort', onExternalAbort);

  try {
    const response = await fetch(url, {
      method: options?.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
    });

    clearTimeout(timer);

    const rawText = await response.text();
    let parsed: unknown = null;
    if (rawText) {
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = null;
      }
    }

    if (!response.ok) {
      const serverMsg =
        (parsed as { error?: { message?: string }; message?: string } | null)?.error?.message ??
        (parsed as { message?: string } | null)?.message ??
        `Máy chủ phản hồi mã lỗi ${response.status}`;

      throw new ApiClientError(serverMsg, { status: response.status });
    }

    return parsed as T;
  } catch (error) {
    clearTimeout(timer);

    if (error instanceof ApiClientError) {
      throw error;
    }

    if (timedOut) {
      throw new ApiClientError(
        `Kết nối quá hạn (${Math.round(timeoutMs / 1000)}s). Kiểm tra máy chủ backend tại ${cleanBase}.`,
        { isTimeout: true, isNetworkError: true }
      );
    }

    if (options?.signal?.aborted) {
      throw error;
    }

    throw new ApiClientError(
      `Không thể kết nối đến máy chủ (${cleanBase}). Hãy chắc chắn backend đang chạy và chung mạng Wi-Fi.`,
      { isNetworkError: true }
    );
  } finally {
    options?.signal?.removeEventListener('abort', onExternalAbort);
  }
}
