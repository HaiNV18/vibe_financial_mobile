import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppSettings } from '../context/AppSettingsContext';
import { CacheStatus } from '../types/market';
import { formatRelativeTimeVi } from '../utils/format';

interface CacheStatusPillProps {
  cacheStatus: CacheStatus | null;
  lastUpdatedAt: string | null;
  isFetching?: boolean;
}

export const CacheStatusPill: React.FC<CacheStatusPillProps> = ({
  cacheStatus,
  lastUpdatedAt,
  isFetching,
}) => {
  const { theme } = useAppSettings();
  const { colors } = theme;

  const getVisuals = () => {
    if (isFetching) {
      return { dot: colors.accentBlue, bg: colors.accentBlueSoft, label: 'Đang đồng bộ' };
    }
    switch (cacheStatus) {
      case 'MISS':
        return { dot: colors.positive, bg: colors.positiveSoft, label: 'Trực tuyến' };
      case 'HIT':
        return { dot: colors.positive, bg: colors.positiveSoft, label: 'Cache máy chủ' };
      case 'STALE':
        return { dot: colors.warning, bg: colors.warningSoft, label: 'Dữ liệu dự phòng' };
      case 'LOCAL':
        return { dot: colors.warning, bg: colors.warningSoft, label: 'Bộ nhớ đệm' };
      default:
        return { dot: colors.neutral, bg: colors.neutralSoft, label: 'Đang kết nối' };
    }
  };

  const visuals = getVisuals();

  return (
    <View style={styles.row}>
      <View style={[styles.pill, { backgroundColor: visuals.bg }]}>
        <View style={[styles.dot, { backgroundColor: visuals.dot }]} />
        <Text style={[styles.pillText, { color: visuals.dot }]}>{visuals.label}</Text>
      </View>
      {lastUpdatedAt ? (
        <Text style={[styles.timeText, { color: colors.textMuted }]}>
          • {formatRelativeTimeVi(lastUpdatedAt)}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  pillText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
