import { NextFunction, Request, Response } from 'express';
import { UpstreamApiError } from '../services/http.service';

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Không tìm thấy endpoint ${req.method} ${req.originalUrl}`,
    },
    timestamp: new Date().toISOString(),
  });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof UpstreamApiError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: 'UPSTREAM_API_ERROR',
        message: err.message,
      },
      timestamp: new Date().toISOString(),
    });
    return;
  }

  const message = err instanceof Error ? err.message : 'Lỗi máy chủ nội bộ';
  console.error('[ServerError]', err);

  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message,
    },
    timestamp: new Date().toISOString(),
  });
}
