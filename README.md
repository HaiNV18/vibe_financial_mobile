# VN Finance Pulse — Ứng dụng Theo dõi Thị trường Tài chính Việt Nam

Ứng dụng di động theo dõi **Giá vàng Việt Nam (SJC, DOJI, PNJ, ...)**, **Tỷ giá ngoại tệ (USD/VND, EUR/VND, JPY/VND)** và **Chứng khoán Việt Nam** trên cùng một Dashboard hiện đại, sử dụng **React Native + Expo Go** và **Node.js + Express.js + TypeScript**.

## Kiến trúc hệ thống

```text
vibe_financial_mobile/
├── backend/                 # Node.js + Express.js + TypeScript API Server
│   └── src/
│       ├── config/          # Cấu hình biến môi trường, TTL cache
│       ├── services/
│       │   ├── cache.service.ts     # In-memory TTL + Stale-While-Error + Single-Flight deduplication
│       │   ├── http.service.ts      # Fetch wrapper có timeout & retry tự động
│       │   ├── gold.service.ts      # Kết nối iGold VN API & chuẩn hóa SJC, DOJI, PNJ
│       │   ├── fx.service.ts        # Kết nối Frankfurter API v2 (USD, EUR, JPY -> VND + lịch sử 10 ngày)
│       │   ├── stocks.service.ts    # Adapter chứng khoán Việt Nam (sẵn sàng gắn SSI / TCBS)
│       │   └── dashboard.service.ts # Tổng hợp song song (Promise.allSettled) chống lỗi dây chuyền
│       ├── controllers/     # Xử lý request, bộ lọc, ?refresh=true
│       ├── routes/          # /health, /api/v1/dashboard, /gold, /fx, /fx/convert, /stocks
│       └── middleware/      # Error handling chuẩn hóa
└── mobile/                  # React Native + Expo SDK (tương thích Expo Go)
    └── src/
        ├── config/api.ts            # Tự động nhận diện IP LAN từ Expo Go
        ├── context/                 # AppSettingsContext (Dark/Light, Lượng/Chỉ, auto-refresh, API URL)
        ├── hooks/useMarketQuery.ts  # SWR offline-first hook (AsyncStorage + auto-refresh + pull-to-refresh)
        ├── services/                # apiClient, storageCache, marketApi
        ├── components/              # GoldCard, FxCard, SparklineChart (SVG), SkeletonLoader, ErrorBanner
        ├── navigation/RootTabs.tsx  # Bottom Tab Navigation (Tổng quan, Vàng, Ngoại tệ, Chứng khoán, Cài đặt)
        └── screens/                 # 5 màn hình chính
```

## Nguồn API thực tế

- **Module Vàng**: iGold VN Public API (`GET https://api.igoldvn.com/api/v1/public/prices/latest`)
- **Module Ngoại tệ**: Frankfurter API v2 (`GET https://api.frankfurter.dev/v2/rates?base=USD&quotes=VND`)
- **Module Chứng khoán**: Kiến trúc `StockMarketProvider` tách biệt, dễ dàng thay thế bằng API thời gian thực (SSI FastConnect / TCBS / DNSE).

## Hướng dẫn chạy dự án

### 1. Khởi chạy Backend (Terminal 1)

```bash
cd backend
npm install
npm run dev
```

Server mặc định chạy tại `http://localhost:4000` (và in sẵn địa chỉ mạng LAN `http://<IP_MAY_TINH>:4000` để điện thoại kết nối).

### 2. Khởi chạy Mobile với Expo Go (Terminal 2)

```bash
cd mobile
npm install
npx expo start
```

- Quét mã QR bằng ứng dụng **Expo Go** trên iOS / Android (đảm bảo điện thoại và máy tính dùng chung mạng Wi-Fi).
- Ứng dụng tự động nhận diện địa chỉ IP mạng LAN của máy tính. Nếu cần thay đổi thủ công hoặc kiểm tra độ trễ kết nối, mở tab **Cài đặt → Kết nối máy chủ Backend → Kiểm tra kết nối**.

## Các Endpoint Backend

| Method | Endpoint | Mô tả |
| --- | --- | --- |
| `GET` | `/health` | Kiểm tra trạng thái server & thống kê bộ nhớ đệm |
| `GET` | `/api/v1/dashboard` | Dữ liệu tổng hợp Vàng + Ngoại tệ + Chứng khoán |
| `GET` | `/api/v1/gold` | Bảng giá vàng chuẩn hóa (hỗ trợ `?brand=SJC&category=bar&refresh=true`) |
| `GET` | `/api/v1/fx` | Tỷ giá USD/VND, EUR/VND, JPY/VND kèm chuỗi lịch sử 10 ngày & USD chợ tự do |
| `GET` | `/api/v1/fx/convert` | Quy đổi tiền tệ (`?amount=100&from=USD&to=VND`) |
| `GET` | `/api/v1/stocks` | Chỉ số VN-Index, VN30, HNX, UPCoM và danh sách cổ phiếu VN30 |
| `POST` | `/api/v1/cache/clear` | Xóa bộ nhớ đệm máy chủ |
