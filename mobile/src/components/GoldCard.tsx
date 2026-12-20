import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppSettings } from '../context/AppSettingsContext';
import { GoldBrand, GoldPriceItem, GoldUnitPreference } from '../types/market';
import {
  formatGoldPrice,
  formatShortTimeVi,
  formatSignedDelta,
  formatSignedPercent,
} from '../utils/format';

interface GoldCardProps {
  item: GoldPriceItem;
  unit: GoldUnitPreference;
  compact?: boolean;
}

const BRAND_COLORS: Record<GoldBrand, { bg: string; text: string }> = {
  SJC: { bg: 'rgba(245, 185, 66, 0.18)', text: '#F5B942' },
  DOJI: { bg: 'rgba(239, 68, 68, 0.16)', text: '#F87171' },
  PNJ: { bg: 'rgba(56, 189, 248, 0.16)', text: '#38BDF8' },
  BTMC: { bg: 'rgba(168, 85, 247, 0.16)', text: '#C084FC' },
  PHUQUY: { bg: 'rgba(251, 146, 60, 0.16)', text: '#FB923C' },
  MIHONG: { bg: 'rgba(236, 72, 153, 0.16)', text: '#F472B6' },
  OTHER: { bg: 'rgba(148, 163, 184, 0.16)', text: '#94A3B8' },
};

export const GoldCard: React.FC<GoldCardProps> = ({ item, unit, compact = false }) => {
  const { theme } = useAppSettings();
  const { colors } = theme;

  const brandBadge = BRAND_COLORS[item.brand] ?? BRAND_COLORS.OTHER;
  const deltaValue = unit === 'chi' ? item.change.sell / 10 : item.change.sell;
  const deltaPct = item.change.sellPercent;

  const trendColor =
    deltaPct > 0 ? colors.positive : deltaPct < 0 ? colors.negative : colors.neutral;
  const trendBg =
    deltaPct > 0 ? colors.positiveSoft : deltaPct < 0 ? colors.negativeSoft : colors.neutralSoft;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          padding: compact ? 13 : 15,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.brandRow}>
          <View style={[styles.brandPill, { backgroundColor: brandBadge.bg }]}>
            <Text style={[styles.brandPillText, { color: brandBadge.text }]}>
              {item.brand}
            </Text>
          </View>
          <View style={[styles.catPill, { backgroundColor: colors.surfaceMuted }]}>
            <Text style={[styles.catPillText, { color: colors.textSecondary }]}>
              {item.categoryLabel}
            </Text>
          </View>
          <Text style={[styles.branchText, { color: colors.textMuted }]}>
            {item.branchLabel}
          </Text>
        </View>

        <View style={[styles.deltaBadge, { backgroundColor: trendBg }]}>
          <Text style={[styles.deltaText, { color: trendColor }]}>
            {formatSignedPercent(deltaPct)}
          </Text>
        </View>
      </View>

      <Text
        style={[styles.name, { color: colors.textPrimary }]}
        numberOfLines={compact ? 1 : 2}
      >
        {compact ? item.shortName : item.name}
      </Text>

      <View style={[styles.priceGrid, { borderTopColor: colors.border }]}>
        <View style={styles.priceCol}>
          <Text style={[styles.priceLabel, { color: colors.textMuted }]}>MUA VÀO</Text>
          <Text style={[styles.priceValue, { color: colors.textPrimary }]}>
            {formatGoldPrice(item.buy, unit)}
          </Text>
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.priceCol}>
          <Text style={[styles.priceLabel, { color: colors.textMuted }]}>BÁN RA</Text>
          <Text style={[styles.priceValue, { color: colors.goldText }]}>
            {formatGoldPrice(item.sell, unit)}
          </Text>
        </View>
      </View>

      {!compact ? (
        <View style={styles.footerRow}>
          <Text style={[styles.footerText, { color: colors.textMuted }]}>
            Chênh lệch:{' '}
            <Text style={{ color: colors.textSecondary, fontWeight: '700' }}>
              {formatGoldPrice(item.spread, unit)} ({item.spreadPercent.toFixed(2)}%)
            </Text>
          </Text>
          <Text style={[styles.footerText, { color: colors.textMuted }]}>
            {deltaValue !== 0 ? `${formatSignedDelta(deltaValue, 0, ' ₫')} • ` : ''}
            {formatShortTimeVi(item.publishedAt)}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },
  brandPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  brandPillText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  catPill: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  catPillText: {
    fontSize: 11,
    fontWeight: '600',
  },
  branchText: {
    fontSize: 11,
    fontWeight: '500',
  },
  deltaBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  deltaText: {
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 8,
    marginBottom: 10,
  },
  priceGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 10,
  },
  priceCol: {
    flex: 1,
  },
  divider: {
    width: 1,
    height: 30,
    marginHorizontal: 12,
  },
  priceLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: 3,
  },
  priceValue: {
    fontSize: 16,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    gap: 8,
  },
  footerText: {
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
});
