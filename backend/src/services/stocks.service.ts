import { env } from '../config/env';
import { StocksMarketData } from '../types/market';
import { CacheResult, marketCache } from './cache.service';

/**
 * Extensible provider interface for Vietnam stock market feeds.
 * Plug in SSI iBoard, TCBS, Vietstock, or DNSE real-time provider here later
 * without changing any controller or mobile screen contracts.
 */
export interface StockMarketProvider {
  readonly name: string;
  fetchOverview(): Promise<StocksMarketData>;
}

function getVietnamMarketStatus(): 'OPEN' | 'CLOSED' | 'PRE_OPEN' {
  // Vietnam time is UTC+7
  const nowUtc = new Date();
  const vnTime = new Date(nowUtc.getTime() + 7 * 60 * 60 * 1000);
  const day = vnTime.getUTCDay();
  const minutes = vnTime.getUTCHours() * 60 + vnTime.getUTCMinutes();

  if (day === 0 || day === 6) return 'CLOSED';
  if (minutes >= 8 * 60 + 45 && minutes < 9 * 60) return 'PRE_OPEN';
  // Morning: 09:00 - 11:30, Afternoon: 13:00 - 14:45
  if ((minutes >= 9 * 60 && minutes <= 11 * 60 + 30) || (minutes >= 13 * 60 && minutes <= 14 * 60 + 45)) {
    return 'OPEN';
  }
  return 'CLOSED';
}

class VietnamPreviewStockProvider implements StockMarketProvider {
  readonly name = 'VN Market Adapter (Sẵn sàng kết nối SSI / TCBS)';

  async fetchOverview(): Promise<StocksMarketData> {
    return {
      dataMode: 'preview',
      provider: this.name,
      note: 'Module Chứng khoán đang chạy dữ liệu tham khảo chuẩn hóa. Bạn có thể gắn API key SSI FastConnect hoặc TCBS vào StocksService để bật dữ liệu khớp lệnh thời gian thực.',
      marketStatus: getVietnamMarketStatus(),
      indices: [
        {
          code: 'VN-INDEX',
          name: 'Sở GDCK TP.HCM (HOSE)',
          value: 1286.42,
          change: 8.75,
          changePercent: 0.68,
          volume: '712,4 triệu',
          turnoverVndBillion: 17850,
          advances: 248,
          declines: 142,
          unchanged: 68,
          history: [1268.1, 1272.4, 1270.8, 1275.2, 1279.6, 1277.7, 1286.42],
        },
        {
          code: 'VN30',
          name: 'Nhóm 30 cổ phiếu vốn hóa lớn',
          value: 1348.18,
          change: 11.24,
          changePercent: 0.84,
          volume: '268,9 triệu',
          turnoverVndBillion: 9120,
          advances: 21,
          declines: 6,
          unchanged: 3,
          history: [1325.0, 1329.5, 1331.2, 1336.9, 1340.1, 1336.9, 1348.18],
        },
        {
          code: 'HNX-INDEX',
          name: 'Sở GDCK Hà Nội (HNX)',
          value: 234.65,
          change: -0.92,
          changePercent: -0.39,
          volume: '64,2 triệu',
          turnoverVndBillion: 1240,
          advances: 76,
          declines: 89,
          unchanged: 55,
          history: [236.4, 236.1, 235.8, 236.2, 235.9, 235.57, 234.65],
        },
        {
          code: 'UPCOM',
          name: 'Thị trường UPCoM',
          value: 93.84,
          change: 0.41,
          changePercent: 0.44,
          volume: '48,5 triệu',
          turnoverVndBillion: 785,
          advances: 142,
          declines: 118,
          unchanged: 96,
          history: [92.9, 93.1, 93.0, 93.25, 93.5, 93.43, 93.84],
        },
      ],
      watchlist: [
        {
          symbol: 'VCB',
          name: 'Ngân hàng TMCP Ngoại thương Việt Nam',
          exchange: 'HOSE',
          sector: 'Ngân hàng',
          price: 93200,
          change: 1100,
          changePercent: 1.19,
          volume: '2,14M',
        },
        {
          symbol: 'FPT',
          name: 'Công ty Cổ phần FPT',
          exchange: 'HOSE',
          sector: 'Công nghệ',
          price: 142500,
          change: 2800,
          changePercent: 2.0,
          volume: '4,82M',
        },
        {
          symbol: 'HPG',
          name: 'Tập đoàn Hòa Phát',
          exchange: 'HOSE',
          sector: 'Thép & Vật liệu',
          price: 27850,
          change: 350,
          changePercent: 1.27,
          volume: '24,6M',
        },
        {
          symbol: 'VNM',
          name: 'Công ty Cổ phần Sữa Việt Nam',
          exchange: 'HOSE',
          sector: 'Tiêu dùng',
          price: 67400,
          change: -400,
          changePercent: -0.59,
          volume: '1,95M',
        },
        {
          symbol: 'TCB',
          name: 'Ngân hàng TMCP Kỹ Thương Việt Nam',
          exchange: 'HOSE',
          sector: 'Ngân hàng',
          price: 24600,
          change: 450,
          changePercent: 1.86,
          volume: '16,2M',
        },
        {
          symbol: 'MWG',
          name: 'Đầu tư Thế Giới Di Động',
          exchange: 'HOSE',
          sector: 'Bán lẻ',
          price: 62100,
          change: -700,
          changePercent: -1.11,
          volume: '5,31M',
        },
      ],
      updatedAt: new Date().toISOString(),
    };
  }
}

const activeProvider: StockMarketProvider = new VietnamPreviewStockProvider();
const STOCKS_CACHE_KEY = 'market:stocks:overview';

export async function getStocksMarketData(
  forceRefresh = false
): Promise<CacheResult<StocksMarketData>> {
  return marketCache.getOrFetch<StocksMarketData>(
    STOCKS_CACHE_KEY,
    () => activeProvider.fetchOverview(),
    {
      freshTtlMs: env.stocksCacheTtlMs,
      staleTtlMs: env.stocksCacheTtlMs * 10,
      forceRefresh,
    }
  );
}
