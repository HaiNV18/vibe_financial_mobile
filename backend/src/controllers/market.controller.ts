import { NextFunction, Request, Response } from 'express';
import { marketCache } from '../services/cache.service';
import { getDashboardSummary } from '../services/dashboard.service';
import { convertFxAmount, getFxMarketData } from '../services/fx.service';
import { getGoldMarketData } from '../services/gold.service';
import { getStocksMarketData } from '../services/stocks.service';
import { ApiResponse } from '../types/market';

const isForceRefresh = (req: Request): boolean => {
  const val = String(req.query.refresh || '').toLowerCase();
  return val === 'true' || val === '1';
};

export async function handleGetDashboard(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await getDashboardSummary(isForceRefresh(req));
    const response: ApiResponse<typeof result.data> = {
      success: true,
      data: result.data,
      meta: {
        timestamp: new Date().toISOString(),
        source: 'iGold VN + Frankfurter API v2',
        cache: result.cache,
        ...(result.warning ? { warning: result.warning } : {}),
      },
    };
    res.setHeader('X-Cache', result.cache.status);
    res.json(response);
  } catch (err) {
    next(err);
  }
}

export async function handleGetGold(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const brand = typeof req.query.brand === 'string' ? req.query.brand : undefined;
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const result = await getGoldMarketData({
      brand,
      category,
      forceRefresh: isForceRefresh(req),
    });

    const response: ApiResponse<typeof result.data> = {
      success: true,
      data: result.data,
      meta: {
        timestamp: new Date().toISOString(),
        source: 'iGold VN Public API',
        cache: result.cache,
        ...(result.warning ? { warning: result.warning } : {}),
      },
    };
    res.setHeader('X-Cache', result.cache.status);
    res.json(response);
  } catch (err) {
    next(err);
  }
}

export async function handleGetFx(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await getFxMarketData(isForceRefresh(req));
    const response: ApiResponse<typeof result.data> = {
      success: true,
      data: result.data,
      meta: {
        timestamp: new Date().toISOString(),
        source: 'Frankfurter API v2',
        cache: result.cache,
        ...(result.warning ? { warning: result.warning } : {}),
      },
    };
    res.setHeader('X-Cache', result.cache.status);
    res.json(response);
  } catch (err) {
    next(err);
  }
}

export async function handleConvertFx(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const amount = Number(req.query.amount ?? 1);
    const from = String(req.query.from || 'USD');
    const to = String(req.query.to || 'VND');

    if (!Number.isFinite(amount) || amount < 0) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_AMOUNT',
          message: 'Tham số amount phải là số không âm hợp lệ.',
        },
      });
      return;
    }

    const conversion = await convertFxAmount({ amount, from, to });
    res.json({
      success: true,
      data: conversion,
      meta: {
        timestamp: new Date().toISOString(),
        source: 'Frankfurter API v2',
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function handleGetStocks(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await getStocksMarketData(isForceRefresh(req));
    const response: ApiResponse<typeof result.data> = {
      success: true,
      data: result.data,
      meta: {
        timestamp: new Date().toISOString(),
        source: result.data.provider,
        cache: result.cache,
        ...(result.warning ? { warning: result.warning } : {}),
      },
    };
    res.setHeader('X-Cache', result.cache.status);
    res.json(response);
  } catch (err) {
    next(err);
  }
}

export function handleClearCache(_req: Request, res: Response): void {
  marketCache.clear();
  res.json({
    success: true,
    message: 'Đã xóa bộ nhớ đệm máy chủ thành công.',
    timestamp: new Date().toISOString(),
  });
}
