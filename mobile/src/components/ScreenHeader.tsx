import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppSettings } from '../context/AppSettingsContext';
import { CacheStatus } from '../types/market';
import { CacheStatusPill } from './CacheStatusPill';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  cacheStatus?: CacheStatus | null;
  lastUpdatedAt?: string | null;
  isFetching?: boolean;
  onRefresh?: () => void;
  rightSlot?: React.ReactNode;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  cacheStatus,
  lastUpdatedAt,
  isFetching,
  onRefresh,
  rightSlot,
}) => {
  const { theme } = useAppSettings();
  const { colors } = theme;

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.titleWrap}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
          {subtitle ? (
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
          ) : null}
        </View>
        <View style={styles.actions}>
          {rightSlot}
          {onRefresh ? (
            <Pressable
              onPress={onRefresh}
              disabled={isFetching}
              style={({ pressed }) => [
                styles.refreshBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
              accessibilityLabel="Làm mới dữ liệu"
            >
              {isFetching ? (
                <ActivityIndicator size="small" color={colors.gold} />
              ) : (
                <Ionicons name="refresh" size={18} color={colors.textPrimary} />
              )}
            </Pressable>
          ) : null}
        </View>
      </View>

      {cacheStatus !== undefined ? (
        <View style={styles.statusRow}>
          <CacheStatusPill
            cacheStatus={cacheStatus ?? null}
            lastUpdatedAt={lastUpdatedAt ?? null}
            isFetching={isFetching}
          />
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  titleWrap: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  refreshBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusRow: {
    marginTop: 8,
  },
});
