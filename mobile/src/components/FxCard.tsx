import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppSettings } from '../context/AppSettingsContext';
import { FxBaseCurrency, FxRateItem } from '../types/market';
import { formatFxRate, formatSignedDelta, formatSignedPercent } from '../utils/format';
import { SparklineChart } from './SparklineChart';

interface FxCardProps {
  item: FxRateItem;
  compact?: boolean;
}

const CURRENCY_BADGE: Record<FxBaseCurrency, { bg: string; fg: string; flag: string }> = {
  USD: { bg: 'rgba(16, 185, 129, 0.16)', fg: '#10B981', flag: 'US' },
  EUR: { bg: 'rgba(56, 189, 248, 0.16)', fg: '#38BDF8', flag: 'EU' },
  JPY: { bg: 'rgba(244, 63, 94, 0.16)', fg: '#FB7185', flag: 'JP' },
};

export const FxCard: React.FC<FxCardProps> = ({ item, compact = false }) => {
  const { theme } = useAppSettings();
  const { colors } = theme;

  const badge = CURRENCY_BADGE[item.base] ?? CURRENCY_BADGE.USD;
  const isUp = item.change > 0;
  const isDown = item.change < 0;
  const trendColor = isUp ? colors.positive : isDown ? colors.negative : colors.accentBlue;
  const trendBg = isUp ? colors.positiveSoft : isDown ? colors.negativeSoft : colors.neutralSoft;
  const sparkValues = item.history.map((h) => h.rate);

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
      <View style={styles.topRow}>
        <View style={styles.leftInfo}>
          <View style={[styles.symbolCircle, { backgroundColor: badge.bg }]}>
            <Text style={[styles.symbolText, { color: badge.fg }]}>{item.symbol}</Text>
          </View>
          <View>
            <View style={styles.pairRow}>
              <Text style={[styles.pairText, { color: colors.textPrimary }]}>{item.pair}</Text>
              <View style={[styles.regionChip, { backgroundColor: colors.surfaceMuted }]}>
                <Text style={[styles.regionText, { color: colors.textMuted }]}>{badge.flag}</Text>
              </View>
            </View>
            <Text style={[styles.currencyName, { color: colors.textSecondary }]}>
              1 {item.base} • {item.name}
            </Text>
          </View>
        </View>

        <View style={styles.rightPrice}>
          <Text style={[styles.rateText, { color: colors.textPrimary }]}>
            {formatFxRate(item.rate)}
          </Text>
          <View style={[styles.deltaPill, { backgroundColor: trendBg }]}>
            <Text style={[styles.deltaText, { color: trendColor }]}>
              {formatSignedPercent(item.changePercent)}
            </Text>
          </View>
        </View>
      </View>

      {!compact ? (
        <View style={[styles.bottomRow, { borderTopColor: colors.border }]}>
          <View style={styles.statsCol}>
            <Text style={[styles.statLine, { color: colors.textMuted }]}>
              Biến động ngày:{' '}
              <Text style={{ color: trendColor, fontWeight: '700' }}>
                {formatSignedDelta(item.change, item.rate < 1000 ? 2 : 0, ' ₫')}
              </Text>
            </Text>
            <Text style={[styles.statLine, { color: colors.textMuted }]}>
              Biên độ 10N:{' '}
              <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>
                {formatFxRate(item.lowRange)} – {formatFxRate(item.highRange)}
              </Text>
            </Text>
            <Text style={[styles.dateText, { color: colors.textMuted }]}>
              Ngày niêm yết: {item.date}
            </Text>
          </View>

          <SparklineChart
            data={sparkValues}
            width={106}
            height={42}
            strokeColor={trendColor}
            gradientId={`fx_${item.base}`}
          />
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  leftInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    flex: 1,
  },
  symbolCircle: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbolText: {
    fontSize: 19,
    fontWeight: '800',
  },
  pairRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pairText: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  regionChip: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  regionText: {
    fontSize: 10,
    fontWeight: '700',
  },
  currencyName: {
    fontSize: 12,
    marginTop: 2,
  },
  rightPrice: {
    alignItems: 'flex-end',
    gap: 4,
  },
  rateText: {
    fontSize: 17,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  deltaPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  deltaText: {
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    gap: 10,
  },
  statsCol: {
    flex: 1,
    gap: 3,
  },
  statLine: {
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
  dateText: {
    fontSize: 10,
    marginTop: 1,
  },
});
