import {
  ApiResponse,
  DashboardData,
  FxMarketData,
  GoldMarketData,
  HealthResponse,
  StocksMarketData,
} from '../types/market';
import { apiRequest } from './apiClient';

export const marketApi = {
  checkHealth(baseUrl: string): Promise<HealthResponse> {
    return apiRequest<HealthResponse>(baseUrl, '/health', { timeoutMs: 6000 });
  },

  getDashboard(
    baseUrl: string,
    forceRefresh = false,
    signal?: AbortSignal
  ): Promise<ApiResponse<DashboardData>> {
    const query = forceRefresh ? '?refresh=true' : '';
    return apiRequest<ApiResponse<DashboardData>>(baseUrl, `/api/v1/dashboard${query}`, {
      signal,
    });
  },

  getGold(
    baseUrl: string,
    forceRefresh = false,
    signal?: AbortSignal
  ): Promise<ApiResponse<GoldMarketData>> {
    const query = forceRefresh ? '?refresh=true' : '';
    return apiRequest<ApiResponse<GoldMarketData>>(baseUrl, `/api/v1/gold${query}`, {
      signal,
    });
  },

  getFx(
    baseUrl: string,
    forceRefresh = false,
    signal?: AbortSignal
  ): Promise<ApiResponse<FxMarketData>> {
    const query = forceRefresh ? '?refresh=true' : '';
    return apiRequest<ApiResponse<FxMarketData>>(baseUrl, `/api/v1/fx${query}`, {
      signal,
    });
  },

  getStocks(
    baseUrl: string,
    forceRefresh = false,
    signal?: AbortSignal
  ): Promise<ApiResponse<StocksMarketData>> {
    const query = forceRefresh ? '?refresh=true' : '';
    return apiRequest<ApiResponse<StocksMarketData>>(baseUrl, `/api/v1/stocks${query}`, {
      signal,
    });
  },

  clearServerCache(baseUrl: string): Promise<{ success: boolean; message: string }> {
    return apiRequest<{ success: boolean; message: string }>(
      baseUrl,
      '/api/v1/cache/clear',
      { method: 'POST', timeoutMs: 6000 }
    );
  },
};
