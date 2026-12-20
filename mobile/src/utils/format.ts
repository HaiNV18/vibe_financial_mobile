import { GoldUnitPreference } from '../types/market';

export function formatNumber(value: number, maximumFractionDigits = 0): string {
  if (!Number.isFinite(value)) return '--';
  return new Intl.NumberFormat('vi-VN', {
    maximumFractionDigits,
    minimumFractionDigits: maximumFractionDigits > 0 && value < 1000 ? Math.min(2, maximumFractionDigits) : 0,
  }).format(value);
}

export function formatVnd(value: number | null | undefined, compact = false): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return '--';
  }
  if (compact && Math.abs(value) >= 1_000_000) {
    const millions = value / 1_000_000;
    return `${formatNumber(millions, 2)} tr`;
  }
  return `${formatNumber(Math.round(value), 0)} ₫`;
}

export function formatGoldPrice(
  vndPerLuong: number | null | undefined,
  unit: GoldUnitPreference,
  compact = false
): string {
  if (vndPerLuong === null || vndPerLuong === undefined || !Number.isFinite(vndPerLuong)) {
    return '--';
  }
  const scaled = unit === 'chi' ? vndPerLuong / 10 : vndPerLuong;
  return formatVnd(scaled, compact);
}

export function formatFxRate(rate: number | null | undefined): string {
  if (rate === null || rate === undefined || !Number.isFinite(rate)) {
    return '--';
  }
  if (rate < 1000) {
    return `${new Intl.NumberFormat('vi-VN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(rate)} ₫`;
  }
  return `${formatNumber(Math.round(rate), 0)} ₫`;
}

export function formatSignedDelta(value: number, fractionDigits = 0, suffix = ''): string {
  if (!Number.isFinite(value) || value === 0) {
    return `0${suffix}`;
  }
  const sign = value > 0 ? '+' : '-';
  const formatted = new Intl.NumberFormat('vi-VN', {
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: fractionDigits > 0 ? fractionDigits : 0,
  }).format(Math.abs(value));
  return `${sign}${formatted}${suffix}`;
}

export function formatSignedPercent(value: number): string {
  if (!Number.isFinite(value) || value === 0) return '0,00%';
  const sign = value > 0 ? '+' : '-';
  const formatted = new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(value));
  return `${sign}${formatted}%`;
}

export function formatRelativeTimeVi(isoString: string | null | undefined): string {
  if (!isoString) return 'Chưa cập nhật';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Chưa cập nhật';

  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 15) return 'Vừa xong';
  if (diffSec < 60) return `${diffSec} giây trước`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} giờ trước`;

  return date.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
  });
}

export function formatShortTimeVi(isoString: string | null | undefined): string {
  if (!isoString) return '--:--';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '--:--';
  return date.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}
