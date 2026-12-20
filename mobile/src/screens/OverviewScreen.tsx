import { Ionicons } from '@expo/vector-icons';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import React, { useCallback } from 'react';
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
import { FxCard } from '../components/FxCard';
import { GoldCard } from '../components/GoldCard';
import { ScreenHeader } from '../components/ScreenHeader';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { SparklineChart } from '../components/SparklineChart';
import { useAppSettings } from '../context/AppSettingsContext';
import { useMarketQuery } from '../hooks/useMarketQuery';
import { RootTabParamList } from '../navigation/types';
import { marketApi } from '../services/marketApi';
import {
  formatFxRate,
  formatGoldPrice,
  formatNumber,
  formatSignedPercent,
} from '../utils/format';

export const OverviewScreen: React.FC = () => {
  const { theme, goldUnit } = useAppSettings();
  const { colors } = theme;
  const navigation = useNavigation<BottomTabNavigationProp<RootTabParamList>>();

  const fetcher = useCallback(
    (baseUrl: string, force: boolean, signal: AbortSignal) =>
      marketApi.getDashboard(baseUrl, force, signal),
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
  } = useMarketQuery('dashboard_overview_v1', fetcher);

  const primaryGoldBars =
    data?.gold?.featured.filter((item) => item.category === 'bar').slice(0, 3) ?? [];
  const sjcSummary = data?.gold?.summary;
  const usdRate = data?.fx?.rates.find((r) => r.base === 'USD');
  const vnIndex = data?.stocks?.indices.find((idx) => idx.code === 'VN-INDEX');

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <ScreenHeader
        title="VN Finance Pulse"
        subtitle="Tổng quan thị trường tài chính Việt Nam"
        cacheStatus={cacheStatus}
        lastUpdatedAt={lastUpdatedAt}
        isFetching={isFetching}
        onRefresh={() => refresh(true)}
      />

      {isInitialLoading && !data ? (
        <SkeletonLoader count={4} cardHeight={118} />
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
          {error ? (
            <ErrorBanner message={error} onRetry={() => refresh(true)} />
          ) : null}
          {!error && warning ? (
            <ErrorBanner message={warning} tone="warning" onRetry={() => refresh(true)} />
          ) : null}

          {data?.errors && data.errors.length > 0 ? (
            <ErrorBanner
              tone="warning"
              message={data.errors.map((e) => `${e.module.toUpperCase()}: ${e.message}`).join(' • ')}
              onRetry={() => refresh(true)}
            />
          ) : null}

          {/* Hero Market Pulse Card */}
          <View
            style={[
              styles.heroCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.borderStrong,
              },
            ]}
          >
            <View style={styles.heroTopRow}>
              <View style={styles.heroTitleRow}>
                <View style={[styles.goldIconWrap, { backgroundColor: colors.goldSoft }]}>
                  <Ionicons name="sparkles" size={16} color={colors.gold} />
                </View>
                <View>
                  <Text style={[styles.heroEyebrow, { color: colors.textMuted }]}>
                    VÀNG MIẾNG SJC ({goldUnit === 'chi' ? '1 CHỈ' : '1 LƯỢNG'})
                  </Text>
                  <Text style={[styles.heroMainPrice, { color: colors.goldText }]}>
                    {formatGoldPrice(sjcSummary?.sjcBarSell, goldUnit)}
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.heroDeltaPill,
                  {
                    backgroundColor:
                      (sjcSummary?.sjcBarChangePercent ?? 0) > 0
                        ? colors.positiveSoft
                        : (sjcSummary?.sjcBarChangePercent ?? 0) < 0
                          ? colors.negativeSoft
                          : colors.neutralSoft,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.heroDeltaText,
                    {
                      color:
                        (sjcSummary?.sjcBarChangePercent ?? 0) > 0
                          ? colors.positive
                          : (sjcSummary?.sjcBarChangePercent ?? 0) < 0
                            ? colors.negative
                            : colors.neutral,
                    },
                  ]}
                >
                  {formatSignedPercent(sjcSummary?.sjcBarChangePercent ?? 0)}
                </Text>
              </View>
            </View>

            <View style={[styles.heroSubRow, { borderTopColor: colors.border }]}>
              <View style={styles.heroMetric}>
                <Text style={[styles.heroMetricLabel, { color: colors.textMuted }]}>
                  SJC Mua vào
                </Text>
                <Text style={[styles.heroMetricValue, { color: colors.textPrimary }]}>
                  {formatGoldPrice(sjcSummary?.sjcBarBuy, goldUnit, true)}
                </Text>
              </View>

              <View style={[styles.heroDivider, { backgroundColor: colors.border }]} />

              <View style={styles.heroMetric}>
                <Text style={[styles.heroMetricLabel, { color: colors.textMuted }]}>
                  USD / VND
                </Text>
                <Text style={[styles.heroMetricValue, { color: colors.textPrimary }]}>
                  {formatFxRate(usdRate?.rate)}
                </Text>
              </View>

              <View style={[styles.heroDivider, { backgroundColor: colors.border }]} />

              <View style={styles.heroMetric}>
                <Text style={[styles.heroMetricLabel, { color: colors.textMuted }]}>
                  VN-INDEX
                </Text>
                <Text
                  style={[
                    styles.heroMetricValue,
                    {
                      color:
                        (vnIndex?.change ?? 0) >= 0 ? colors.positive : colors.negative,
                    },
                  ]}
                >
                  {vnIndex ? formatNumber(vnIndex.value, 2) : '--'}
                </Text>
              </View>
            </View>
          </View>

          {/* Gold Market Highlights */}
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleGroup}>
              <Ionicons name="diamond-outline" size={17} color={colors.gold} />
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                Thị trường Vàng (SJC · DOJI · PNJ)
              </Text>
            </View>
            <Pressable onPress={() => navigation.navigate('Gold')}>
              <Text style={[styles.seeAllText, { color: colors.gold }]}>Chi tiết ›</Text>
            </Pressable>
          </View>

          <View style={styles.sectionBody}>
            {primaryGoldBars.length > 0 ? (
              primaryGoldBars.map((item) => (
                <GoldCard key={item.id} item={item} unit={goldUnit} compact />
              ))
            ) : (
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                Không có dữ liệu vàng để hiển thị.
              </Text>
            )}
          </View>

          {/* FX Market Highlights */}
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleGroup}>
              <Ionicons name="swap-horizontal-outline" size={18} color={colors.accentBlue} />
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                Tỷ giá Ngoại tệ
              </Text>
            </View>
            <Pressable onPress={() => navigation.navigate('Fx')}>
              <Text style={[styles.seeAllText, { color: colors.accentBlue }]}>Quy đổi ›</Text>
            </Pressable>
          </View>

          <View style={styles.sectionBody}>
            {data?.fx?.rates && data.fx.rates.length > 0 ? (
              data.fx.rates.map((rate) => <FxCard key={rate.pair} item={rate} compact />)
            ) : (
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                Không có dữ liệu ngoại tệ.
              </Text>
            )}
          </View>

          {/* Stocks Snapshot */}
          {data?.stocks && data.stocks.indices.length > 0 ? (
            <>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleGroup}>
                  <Ionicons name="trending-up-outline" size={18} color={colors.positive} />
                  <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                    Chỉ số Chứng khoán
                  </Text>
                </View>
                <Pressable onPress={() => navigation.navigate('Stocks')}>
                  <Text style={[styles.seeAllText, { color: colors.positive }]}>Bảng giá ›</Text>
                </Pressable>
              </View>

              <View style={styles.indexRow}>
                {data.stocks.indices.slice(0, 2).map((idx) => {
                  const isPositive = idx.change >= 0;
                  const trendColor = isPositive ? colors.positive : colors.negative;
                  return (
                    <Pressable
                      key={idx.code}
                      onPress={() => navigation.navigate('Stocks')}
                      style={[
                        styles.indexTile,
                        { backgroundColor: colors.surface, borderColor: colors.border },
                      ]}
                    >
                      <View style={styles.indexTileTop}>
                        <Text style={[styles.indexCode, { color: colors.textPrimary }]}>
                          {idx.code}
                        </Text>
                        <Text style={[styles.indexDelta, { color: trendColor }]}>
                          {formatSignedPercent(idx.changePercent)}
                        </Text>
                      </View>
                      <Text style={[styles.indexValue, { color: colors.textPrimary }]}>
                        {formatNumber(idx.value, 2)}
                      </Text>
                      <View style={styles.sparkWrap}>
                        <SparklineChart
                          data={idx.history}
                          width={120}
                          height={32}
                          strokeColor={trendColor}
                          gradientId={`ov_${idx.code}`}
                        />
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </>
          ) : null}

          <View style={styles.footerNote}>
            <Text style={[styles.footerNoteText, { color: colors.textMuted }]}>
              Nguồn dữ liệu: iGold VN Public API & Frankfurter API v2
            </Text>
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
  heroCard: {
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  heroTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  goldIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  heroMainPrice: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  heroDeltaPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  heroDeltaText: {
    fontSize: 12,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  heroSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  heroMetric: {
    flex: 1,
  },
  heroDivider: {
    width: 1,
    height: 28,
    marginHorizontal: 10,
  },
  heroMetricLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 3,
  },
  heroMetricValue: {
    fontSize: 14,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 4,
    marginBottom: 10,
  },
  sectionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
  },
  sectionBody: {
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 18,
  },
  indexRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 16,
  },
  indexTile: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
  },
  indexTileTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  indexCode: {
    fontSize: 13,
    fontWeight: '800',
  },
  indexDelta: {
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  indexValue: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  sparkWrap: {
    marginTop: 6,
    alignItems: 'flex-start',
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 16,
  },
  footerNote: {
    alignItems: 'center',
    paddingTop: 8,
  },
  footerNoteText: {
    fontSize: 11,
  },
});
