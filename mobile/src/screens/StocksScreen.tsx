import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useMemo, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ErrorBanner } from '../components/ErrorBanner';
import { ScreenHeader } from '../components/ScreenHeader';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { SparklineChart } from '../components/SparklineChart';
import { useAppSettings } from '../context/AppSettingsContext';
import { useMarketQuery } from '../hooks/useMarketQuery';
import { marketApi } from '../services/marketApi';
import {
  formatNumber,
  formatSignedDelta,
  formatSignedPercent,
  formatVnd,
} from '../utils/format';

export const StocksScreen: React.FC = () => {
  const { theme } = useAppSettings();
  const { colors } = theme;
  const [searchQuery, setSearchQuery] = useState('');

  const fetcher = useCallback(
    (baseUrl: string, force: boolean, signal: AbortSignal) =>
      marketApi.getStocks(baseUrl, force, signal),
    []
  );

  const {
    data,
    isInitialLoading,
    isRefreshing,
    isFetching,
    error,
    cacheStatus,
    lastUpdatedAt,
    refresh,
  } = useMarketQuery('stocks_market_v1', fetcher);

  const filteredWatchlist = useMemo(() => {
    const list = data?.watchlist ?? [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) =>
        item.symbol.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.sector.toLowerCase().includes(q)
    );
  }, [data, searchQuery]);

  const sessionInfo = useMemo(() => {
    switch (data?.marketStatus) {
      case 'OPEN':
        return { label: 'Phiên giao dịch đang mở', color: colors.positive, bg: colors.positiveSoft };
      case 'PRE_OPEN':
        return { label: 'Phiên khớp lệnh định kỳ ATO', color: colors.warning, bg: colors.warningSoft };
      default:
        return { label: 'Ngoài giờ giao dịch HOSE/HNX', color: colors.neutral, bg: colors.neutralSoft };
    }
  }, [data?.marketStatus, colors]);

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <ScreenHeader
        title="Chứng khoán VN"
        subtitle="HOSE · HNX · UPCoM · VN30"
        cacheStatus={cacheStatus}
        lastUpdatedAt={lastUpdatedAt}
        isFetching={isFetching}
        onRefresh={() => refresh(true)}
      />

      {isInitialLoading && !data ? (
        <SkeletonLoader count={4} cardHeight={116} />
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
              tintColor={colors.positive}
              colors={[colors.positive]}
            />
          }
        >
          {error ? <ErrorBanner message={error} onRetry={() => refresh(true)} /> : null}

          {/* Market Status & Architecture Adapter Notice */}
          <View
            style={[
              styles.statusCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.statusRow}>
              <View style={[styles.sessionBadge, { backgroundColor: sessionInfo.bg }]}>
                <View style={[styles.sessionDot, { backgroundColor: sessionInfo.color }]} />
                <Text style={[styles.sessionText, { color: sessionInfo.color }]}>
                  {sessionInfo.label}
                </Text>
              </View>
              {data?.dataMode === 'preview' ? (
                <View style={[styles.modeChip, { backgroundColor: colors.accentBlueSoft }]}>
                  <Text style={[styles.modeText, { color: colors.accentBlue }]}>
                    Preview Adapter
                  </Text>
                </View>
              ) : null}
            </View>
            {data?.note ? (
              <Text style={[styles.noteText, { color: colors.textSecondary }]}>
                {data.note}
              </Text>
            ) : null}
          </View>

          {/* 2x2 Indices Grid */}
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Chỉ số thị trường
          </Text>
          <View style={styles.grid}>
            {data?.indices.map((idx) => {
              const isPos = idx.change >= 0;
              const trendColor = isPos ? colors.positive : colors.negative;
              const total = idx.advances + idx.declines + idx.unchanged || 1;

              return (
                <View
                  key={idx.code}
                  style={[
                    styles.indexCard,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <View style={styles.indexTop}>
                    <Text style={[styles.indexCode, { color: colors.textPrimary }]}>
                      {idx.code}
                    </Text>
                    <Text style={[styles.indexPct, { color: trendColor }]}>
                      {formatSignedPercent(idx.changePercent)}
                    </Text>
                  </View>

                  <Text style={[styles.indexVal, { color: colors.textPrimary }]}>
                    {formatNumber(idx.value, 2)}
                  </Text>
                  <Text style={[styles.indexDelta, { color: trendColor }]}>
                    {formatSignedDelta(idx.change, 2)} điểm
                  </Text>

                  <View style={styles.sparkRow}>
                    <SparklineChart
                      data={idx.history}
                      width={126}
                      height={34}
                      strokeColor={trendColor}
                      gradientId={`stk_${idx.code}`}
                    />
                  </View>

                  {/* Market Breadth Bar */}
                  <View style={styles.breadthBar}>
                    <View
                      style={{
                        flex: idx.advances / total,
                        backgroundColor: colors.positive,
                        height: 4,
                        borderTopLeftRadius: 2,
                        borderBottomLeftRadius: 2,
                      }}
                    />
                    <View
                      style={{
                        flex: idx.unchanged / total,
                        backgroundColor: colors.warning,
                        height: 4,
                      }}
                    />
                    <View
                      style={{
                        flex: idx.declines / total,
                        backgroundColor: colors.negative,
                        height: 4,
                        borderTopRightRadius: 2,
                        borderBottomRightRadius: 2,
                      }}
                    />
                  </View>

                  <View style={styles.breadthLabels}>
                    <Text style={[styles.breadthText, { color: colors.positive }]}>
                      ▲ {idx.advances}
                    </Text>
                    <Text style={[styles.breadthText, { color: colors.textMuted }]}>
                      {formatNumber(idx.turnoverVndBillion)} tỷ
                    </Text>
                    <Text style={[styles.breadthText, { color: colors.negative }]}>
                      ▼ {idx.declines}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>

          {/* Watchlist Search & Rows */}
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Danh sách theo dõi VN30
          </Text>

          <View
            style={[
              styles.searchWrap,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Ionicons name="search-outline" size={17} color={colors.textMuted} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Tìm mã cổ phiếu (VCB, FPT, HPG...)"
              placeholderTextColor={colors.textMuted}
              style={[styles.searchInput, { color: colors.textPrimary }]}
            />
          </View>

          <View
            style={[
              styles.watchCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            {filteredWatchlist.map((stock, idx) => {
              const isPos = stock.change >= 0;
              const trendColor = isPos ? colors.positive : colors.negative;
              const trendBg = isPos ? colors.positiveSoft : colors.negativeSoft;

              return (
                <View
                  key={stock.symbol}
                  style={[
                    styles.stockRow,
                    idx < filteredWatchlist.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.stockLeft}>
                    <View style={styles.symbolLine}>
                      <Text style={[styles.stockSymbol, { color: colors.textPrimary }]}>
                        {stock.symbol}
                      </Text>
                      <View
                        style={[styles.exchangeBadge, { backgroundColor: colors.surfaceMuted }]}
                      >
                        <Text style={[styles.exchangeText, { color: colors.textMuted }]}>
                          {stock.exchange}
                        </Text>
                      </View>
                      <Text style={[styles.sectorText, { color: colors.textMuted }]}>
                        {stock.sector}
                      </Text>
                    </View>
                    <Text
                      style={[styles.stockName, { color: colors.textSecondary }]}
                      numberOfLines={1}
                    >
                      {stock.name}
                    </Text>
                  </View>

                  <View style={styles.stockRight}>
                    <Text style={[styles.stockPrice, { color: colors.textPrimary }]}>
                      {formatVnd(stock.price)}
                    </Text>
                    <View style={[styles.pctChip, { backgroundColor: trendBg }]}>
                      <Text style={[styles.pctText, { color: trendColor }]}>
                        {formatSignedPercent(stock.changePercent)}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}

            {filteredWatchlist.length === 0 ? (
              <Text style={[styles.emptySearch, { color: colors.textMuted }]}>
                Không tìm thấy mã cổ phiếu phù hợp.
              </Text>
            ) : null}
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
  statusCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
    gap: 8,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  sessionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  sessionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  sessionText: {
    fontSize: 11,
    fontWeight: '700',
  },
  modeChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  modeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  noteText: {
    fontSize: 12,
    lineHeight: 17,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 18,
  },
  indexCard: {
    width: '48.3%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
  },
  indexTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  indexCode: {
    fontSize: 13,
    fontWeight: '800',
  },
  indexPct: {
    fontSize: 11,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  indexVal: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  indexDelta: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
    fontVariant: ['tabular-nums'],
  },
  sparkRow: {
    marginVertical: 6,
  },
  breadthBar: {
    flexDirection: 'row',
    gap: 2,
    marginTop: 2,
  },
  breadthLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  breadthText: {
    fontSize: 10,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  watchCard: {
    marginHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    gap: 10,
  },
  stockLeft: {
    flex: 1,
  },
  symbolLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stockSymbol: {
    fontSize: 15,
    fontWeight: '800',
  },
  exchangeBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  exchangeText: {
    fontSize: 9,
    fontWeight: '700',
  },
  sectorText: {
    fontSize: 11,
  },
  stockName: {
    fontSize: 12,
    marginTop: 2,
  },
  stockRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  stockPrice: {
    fontSize: 14,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  pctChip: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  pctText: {
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  emptySearch: {
    textAlign: 'center',
    paddingVertical: 20,
    fontSize: 13,
  },
});
