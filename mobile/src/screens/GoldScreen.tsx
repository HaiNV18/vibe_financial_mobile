import React, { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ErrorBanner } from '../components/ErrorBanner';
import { GoldCard } from '../components/GoldCard';
import { ScreenHeader } from '../components/ScreenHeader';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { useAppSettings } from '../context/AppSettingsContext';
import { useMarketQuery } from '../hooks/useMarketQuery';
import { marketApi } from '../services/marketApi';
import { GoldCategory, GoldPriceItem } from '../types/market';
import { formatGoldPrice } from '../utils/format';

type BrandFilter = 'ALL' | 'SJC' | 'DOJI' | 'PNJ' | 'OTHER';
type CategoryFilter = 'all' | GoldCategory;

const BRAND_FILTERS: Array<{ key: BrandFilter; label: string }> = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'SJC', label: 'SJC' },
  { key: 'DOJI', label: 'DOJI' },
  { key: 'PNJ', label: 'PNJ' },
  { key: 'OTHER', label: 'Khác' },
];

const CATEGORY_FILTERS: Array<{ key: CategoryFilter; label: string }> = [
  { key: 'all', label: 'Tất cả loại' },
  { key: 'bar', label: 'Vàng miếng' },
  { key: 'ring', label: 'Vàng nhẫn 9999' },
];

export const GoldScreen: React.FC = () => {
  const { theme, goldUnit, setGoldUnit } = useAppSettings();
  const { colors } = theme;
  const [brandFilter, setBrandFilter] = useState<BrandFilter>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');

  const fetcher = useCallback(
    (baseUrl: string, force: boolean, signal: AbortSignal) =>
      marketApi.getGold(baseUrl, force, signal),
    []
  );

  const {
    data,
    isInitialLoading,
    isRefreshing,
    isFetching,
    error,
    warning,
    cacheStatus,
    lastUpdatedAt,
    refresh,
  } = useMarketQuery('gold_market_v1', fetcher);

  const filteredItems = useMemo<GoldPriceItem[]>(() => {
    if (!data?.items) return [];
    return data.items.filter((item) => {
      if (brandFilter === 'OTHER') {
        if (item.brand === 'SJC' || item.brand === 'DOJI' || item.brand === 'PNJ') {
          return false;
        }
      } else if (brandFilter !== 'ALL' && item.brand !== brandFilter) {
        return false;
      }

      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      return true;
    });
  }, [data, brandFilter, categoryFilter]);

  const compareRows = useMemo(() => {
    if (!data?.items) return [];
    const brands: Array<'SJC' | 'DOJI' | 'PNJ'> = ['SJC', 'DOJI', 'PNJ'];
    return brands
      .map((b) => data.items.find((i) => i.brand === b && i.category === 'bar'))
      .filter((i): i is GoldPriceItem => Boolean(i));
  }, [data]);

  const unitSwitcher = (
    <View
      style={[
        styles.unitToggle,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <Pressable
        onPress={() => setGoldUnit('luong')}
        style={[
          styles.unitOption,
          goldUnit === 'luong' && { backgroundColor: colors.gold },
        ]}
      >
        <Text
          style={[
            styles.unitText,
            { color: goldUnit === 'luong' ? '#090E1A' : colors.textSecondary },
          ]}
        >
          Lượng
        </Text>
      </Pressable>
      <Pressable
        onPress={() => setGoldUnit('chi')}
        style={[
          styles.unitOption,
          goldUnit === 'chi' && { backgroundColor: colors.gold },
        ]}
      >
        <Text
          style={[
            styles.unitText,
            { color: goldUnit === 'chi' ? '#090E1A' : colors.textSecondary },
          ]}
        >
          Chỉ
        </Text>
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <ScreenHeader
        title="Thị trường Vàng"
        subtitle="Cập nhật trực tiếp từ iGold VN"
        cacheStatus={cacheStatus}
        lastUpdatedAt={lastUpdatedAt}
        isFetching={isFetching}
        onRefresh={() => refresh(true)}
        rightSlot={unitSwitcher}
      />

      {isInitialLoading && !data ? (
        <SkeletonLoader count={5} cardHeight={124} />
      ) : error && !data ? (
        <ErrorBanner
          variant="fullscreen"
          message={error}
          onRetry={() => refresh(true)}
        />
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => refresh(true)}
              tintColor={colors.gold}
              colors={[colors.gold]}
            />
          }
        >
          {error ? <ErrorBanner message={error} onRetry={() => refresh(true)} /> : null}
          {!error && warning ? (
            <ErrorBanner message={warning} tone="warning" onRetry={() => refresh(true)} />
          ) : null}

          {/* Summary KPI Strip */}
          {data?.summary ? (
            <View style={styles.kpiRow}>
              <View
                style={[
                  styles.kpiCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>
                  SJC BÁN RA
                </Text>
                <Text style={[styles.kpiValue, { color: colors.goldText }]}>
                  {formatGoldPrice(data.summary.sjcBarSell, goldUnit, true)}
                </Text>
              </View>
              <View
                style={[
                  styles.kpiCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>
                  CHÊNH LỆCH TB
                </Text>
                <Text style={[styles.kpiValue, { color: colors.textPrimary }]}>
                  {formatGoldPrice(data.summary.averageSpread, goldUnit, true)}
                </Text>
              </View>
              <View
                style={[
                  styles.kpiCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>
                  ĐƠN VỊ
                </Text>
                <Text style={[styles.kpiValue, { color: colors.accentBlue }]}>
                  {goldUnit === 'chi' ? '1 Chỉ' : '1 Lượng'}
                </Text>
              </View>
            </View>
          ) : null}

          {/* Quick Comparison Table: SJC vs DOJI vs PNJ */}
          {compareRows.length > 0 ? (
            <View
              style={[
                styles.tableCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.tableTitle, { color: colors.textPrimary }]}>
                So sánh nhanh Vàng miếng SJC ({goldUnit === 'chi' ? 'VNĐ/chỉ' : 'VNĐ/lượng'})
              </Text>
              <View style={[styles.tableHeaderRow, { borderBottomColor: colors.border }]}>
                <Text style={[styles.th, styles.colBrand, { color: colors.textMuted }]}>
                  Thương hiệu
                </Text>
                <Text style={[styles.th, styles.colNum, { color: colors.textMuted }]}>
                  Mua vào
                </Text>
                <Text style={[styles.th, styles.colNum, { color: colors.textMuted }]}>
                  Bán ra
                </Text>
              </View>
              {compareRows.map((row, idx) => (
                <View
                  key={row.id}
                  style={[
                    styles.tableRow,
                    idx < compareRows.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[styles.tdBrand, styles.colBrand, { color: colors.textPrimary }]}
                  >
                    {row.brand}
                  </Text>
                  <Text
                    style={[styles.tdNum, styles.colNum, { color: colors.textSecondary }]}
                  >
                    {formatGoldPrice(row.buy, goldUnit)}
                  </Text>
                  <Text
                    style={[styles.tdNumBold, styles.colNum, { color: colors.goldText }]}
                  >
                    {formatGoldPrice(row.sell, goldUnit)}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}

          {/* Brand Filter Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {BRAND_FILTERS.map((chip) => {
              const active = brandFilter === chip.key;
              return (
                <Pressable
                  key={chip.key}
                  onPress={() => setBrandFilter(chip.key)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.gold : colors.surface,
                      borderColor: active ? colors.gold : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: active ? '#090E1A' : colors.textSecondary },
                    ]}
                  >
                    {chip.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Category Filter Chips */}
          <View style={styles.catFilterRow}>
            {CATEGORY_FILTERS.map((cat) => {
              const active = categoryFilter === cat.key;
              return (
                <Pressable
                  key={cat.key}
                  onPress={() => setCategoryFilter(cat.key)}
                  style={[
                    styles.catChip,
                    {
                      backgroundColor: active ? colors.goldSoft : 'transparent',
                      borderColor: active ? colors.gold : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.catChipText,
                      { color: active ? colors.goldText : colors.textMuted },
                    ]}
                  >
                    {cat.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Gold Items List */}
          <View style={styles.list}>
            {filteredItems.length > 0 ? (
              filteredItems.map((item) => (
                <GoldCard key={item.id} item={item} unit={goldUnit} />
              ))
            ) : (
              <View
                style={[
                  styles.emptyBox,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                  Không có sản phẩm vàng khớp bộ lọc hiện tại.
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 28,
  },
  unitToggle: {
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: 1,
    padding: 2,
  },
  unitOption: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },
  unitText: {
    fontSize: 11,
    fontWeight: '700',
  },
  kpiRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 14,
  },
  kpiCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 11,
    paddingHorizontal: 10,
  },
  kpiLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  kpiValue: {
    fontSize: 14,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  tableCard: {
    marginHorizontal: 16,
    marginBottom: 14,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  tableTitle: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 10,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    paddingBottom: 7,
    borderBottomWidth: 1,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 9,
    alignItems: 'center',
  },
  th: {
    fontSize: 11,
    fontWeight: '700',
  },
  colBrand: {
    flex: 0.9,
  },
  colNum: {
    flex: 1.15,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  tdBrand: {
    fontSize: 13,
    fontWeight: '800',
  },
  tdNum: {
    fontSize: 12,
    fontWeight: '600',
  },
  tdNumBold: {
    fontSize: 13,
    fontWeight: '800',
  },
  filterRow: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 10,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  catFilterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 12,
  },
  catChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  catChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  list: {
    paddingHorizontal: 16,
    gap: 11,
  },
  emptyBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
  },
});
