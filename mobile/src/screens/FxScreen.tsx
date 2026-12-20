import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ErrorBanner } from '../components/ErrorBanner';
import { FxCard } from '../components/FxCard';
import { ScreenHeader } from '../components/ScreenHeader';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { useAppSettings } from '../context/AppSettingsContext';
import { useMarketQuery } from '../hooks/useMarketQuery';
import { marketApi } from '../services/marketApi';
import { FxBaseCurrency } from '../types/market';
import {
  formatFxRate,
  formatNumber,
  formatShortTimeVi,
  formatSignedPercent,
  formatVnd,
} from '../utils/format';

const CURRENCIES: FxBaseCurrency[] = ['USD', 'EUR', 'JPY'];
const PRESET_AMOUNTS = ['100', '500', '1000', '5000'];

export const FxScreen: React.FC = () => {
  const { theme } = useAppSettings();
  const { colors } = theme;

  const [selectedCurrency, setSelectedCurrency] = useState<FxBaseCurrency>('USD');
  const [direction, setDirection] = useState<'TO_VND' | 'FROM_VND'>('TO_VND');
  const [amountText, setAmountText] = useState('100');

  const fetcher = useCallback(
    (baseUrl: string, force: boolean, signal: AbortSignal) =>
      marketApi.getFx(baseUrl, force, signal),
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
  } = useMarketQuery('fx_market_v1', fetcher);

  const selectedRateObj = useMemo(
    () => data?.rates.find((r) => r.base === selectedCurrency) ?? data?.rates[0],
    [data, selectedCurrency]
  );

  const parsedAmount = useMemo(() => {
    const cleaned = amountText.replace(/,/g, '.').replace(/[^0-9.]/g, '');
    const num = Number(cleaned);
    return Number.isFinite(num) && num >= 0 ? num : 0;
  }, [amountText]);

  const convertedText = useMemo(() => {
    if (!selectedRateObj || selectedRateObj.rate <= 0) return '--';
    if (direction === 'TO_VND') {
      return formatVnd(parsedAmount * selectedRateObj.rate);
    }
    const result = parsedAmount / selectedRateObj.rate;
    return `${formatNumber(result, 2)} ${selectedRateObj.base}`;
  }, [selectedRateObj, parsedAmount, direction]);

  const toggleDirection = () => {
    setDirection((prev) => {
      const next = prev === 'TO_VND' ? 'FROM_VND' : 'TO_VND';
      setAmountText(next === 'TO_VND' ? '100' : '1000000');
      return next;
    });
  };

  const freeUsd = data?.freeMarketUsd;

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <ScreenHeader
        title="Tỷ giá Ngoại tệ"
        subtitle="Dữ liệu thời gian thực từ Frankfurter API v2"
        cacheStatus={cacheStatus}
        lastUpdatedAt={lastUpdatedAt}
        isFetching={isFetching}
        onRefresh={() => refresh(true)}
      />

      {isInitialLoading && !data ? (
        <SkeletonLoader count={4} cardHeight={132} />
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
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => refresh(true)}
              tintColor={colors.accentBlue}
              colors={[colors.accentBlue]}
            />
          }
        >
          {error ? <ErrorBanner message={error} onRetry={() => refresh(true)} /> : null}
          {!error && warning ? (
            <ErrorBanner message={warning} tone="warning" onRetry={() => refresh(true)} />
          ) : null}

          {/* Interactive Currency Converter */}
          <View
            style={[
              styles.converterCard,
              { backgroundColor: colors.surface, borderColor: colors.borderStrong },
            ]}
          >
            <View style={styles.converterHeader}>
              <View style={styles.converterTitleRow}>
                <Ionicons name="calculator-outline" size={17} color={colors.accentBlue} />
                <Text style={[styles.converterTitle, { color: colors.textPrimary }]}>
                  Quy đổi nhanh ngoại tệ
                </Text>
              </View>
              <Pressable
                onPress={toggleDirection}
                style={({ pressed }) => [
                  styles.swapBtn,
                  {
                    backgroundColor: colors.accentBlueSoft,
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                <Ionicons name="swap-vertical" size={14} color={colors.accentBlue} />
                <Text style={[styles.swapBtnText, { color: colors.accentBlue }]}>
                  Đảo chiều
                </Text>
              </Pressable>
            </View>

            {/* Currency selector pills */}
            <View style={styles.currencyPills}>
              {CURRENCIES.map((code) => {
                const active = selectedCurrency === code;
                return (
                  <Pressable
                    key={code}
                    onPress={() => setSelectedCurrency(code)}
                    style={[
                      styles.currPill,
                      {
                        backgroundColor: active ? colors.accentBlue : colors.surfaceMuted,
                        borderColor: active ? colors.accentBlue : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.currPillText,
                        { color: active ? '#080D18' : colors.textSecondary },
                      ]}
                    >
                      {code}/VND
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Amount input */}
            <View
              style={[
                styles.inputBox,
                { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.inputCurrencyTag, { color: colors.textMuted }]}>
                {direction === 'TO_VND' ? selectedCurrency : 'VND'}
              </Text>
              <TextInput
                value={amountText}
                onChangeText={setAmountText}
                keyboardType="decimal-pad"
                placeholder="Nhập số tiền..."
                placeholderTextColor={colors.textMuted}
                style={[styles.amountInput, { color: colors.textPrimary }]}
              />
            </View>

            {/* Quick presets */}
            {direction === 'TO_VND' ? (
              <View style={styles.presetRow}>
                {PRESET_AMOUNTS.map((preset) => (
                  <Pressable
                    key={preset}
                    onPress={() => setAmountText(preset)}
                    style={[
                      styles.presetChip,
                      {
                        backgroundColor:
                          amountText === preset ? colors.accentBlueSoft : colors.surfaceMuted,
                        borderColor:
                          amountText === preset ? colors.accentBlue : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.presetText,
                        {
                          color:
                            amountText === preset
                              ? colors.accentBlue
                              : colors.textSecondary,
                        },
                      ]}
                    >
                      {formatNumber(Number(preset))}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}

            {/* Output box */}
            <View
              style={[
                styles.resultBox,
                { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.resultLabel, { color: colors.textMuted }]}>
                KẾT QUẢ QUY ĐỔI ({direction === 'TO_VND' ? 'VND' : selectedCurrency})
              </Text>
              <Text style={[styles.resultValue, { color: colors.accentBlue }]}>
                {convertedText}
              </Text>
              {selectedRateObj ? (
                <Text style={[styles.resultSub, { color: colors.textMuted }]}>
                  1 {selectedRateObj.base} = {formatFxRate(selectedRateObj.rate)} • Ngày{' '}
                  {selectedRateObj.date}
                </Text>
              ) : null}
            </View>
          </View>

          {/* Main FX Pairs List */}
          <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>
            Tỷ giá các cặp ngoại tệ chính
          </Text>
          <View style={styles.list}>
            {data?.rates.map((rate) => (
              <FxCard key={rate.pair} item={rate} />
            ))}
          </View>

          {/* Vietnam Free-Market USD reference card */}
          {freeUsd ? (
            <View
              style={[
                styles.freeMarketCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.freeTopRow}>
                <View>
                  <Text style={[styles.freeEyebrow, { color: colors.gold }]}>
                    THAM KHẢO THỊ TRƯỜNG VIỆT NAM
                  </Text>
                  <Text style={[styles.freeTitle, { color: colors.textPrimary }]}>
                    {freeUsd.name}
                  </Text>
                </View>
                <View
                  style={[
                    styles.freeBadge,
                    {
                      backgroundColor:
                        freeUsd.changePercent >= 0
                          ? colors.positiveSoft
                          : colors.negativeSoft,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.freeBadgeText,
                      {
                        color:
                          freeUsd.changePercent >= 0
                            ? colors.positive
                            : colors.negative,
                      },
                    ]}
                  >
                    {formatSignedPercent(freeUsd.changePercent)}
                  </Text>
                </View>
              </View>

              <View style={[styles.freePriceRow, { borderTopColor: colors.border }]}>
                <View style={styles.freeCol}>
                  <Text style={[styles.freeLabel, { color: colors.textMuted }]}>
                    MUA VÀO
                  </Text>
                  <Text style={[styles.freePrice, { color: colors.textPrimary }]}>
                    {formatFxRate(freeUsd.buy)}
                  </Text>
                </View>
                <View style={[styles.freeDivider, { backgroundColor: colors.border }]} />
                <View style={styles.freeCol}>
                  <Text style={[styles.freeLabel, { color: colors.textMuted }]}>
                    BÁN RA
                  </Text>
                  <Text style={[styles.freePrice, { color: colors.goldText }]}>
                    {formatFxRate(freeUsd.sell)}
                  </Text>
                </View>
                <View style={[styles.freeDivider, { backgroundColor: colors.border }]} />
                <View style={styles.freeCol}>
                  <Text style={[styles.freeLabel, { color: colors.textMuted }]}>
                    CHÊNH LỆCH
                  </Text>
                  <Text style={[styles.freePrice, { color: colors.textSecondary }]}>
                    {formatFxRate(freeUsd.spread)}
                  </Text>
                </View>
              </View>

              <Text style={[styles.freeFooter, { color: colors.textMuted }]}>
                Nguồn: iGold VN • Cập nhật {formatShortTimeVi(freeUsd.publishedAt)}
              </Text>
            </View>
          ) : null}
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
  converterCard: {
    marginHorizontal: 16,
    marginBottom: 18,
    borderRadius: 18,
    borderWidth: 1,
    padding: 15,
  },
  converterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  converterTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  converterTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  swapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  swapBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  currencyPills: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  currPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  currPillText: {
    fontSize: 12,
    fontWeight: '800',
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 48,
    gap: 10,
  },
  inputCurrencyTag: {
    fontSize: 13,
    fontWeight: '800',
    minWidth: 34,
  },
  amountInput: {
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  presetRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  presetChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  presetText: {
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  resultBox: {
    marginTop: 12,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  resultLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  resultValue: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 3,
    fontVariant: ['tabular-nums'],
  },
  resultSub: {
    fontSize: 11,
    marginTop: 4,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '800',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  list: {
    paddingHorizontal: 16,
    gap: 11,
    marginBottom: 16,
  },
  freeMarketCard: {
    marginHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
  },
  freeTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  freeEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  freeTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 2,
  },
  freeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  freeBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  freePriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  freeCol: {
    flex: 1,
  },
  freeDivider: {
    width: 1,
    height: 28,
    marginHorizontal: 8,
  },
  freeLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 3,
  },
  freePrice: {
    fontSize: 14,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  freeFooter: {
    fontSize: 11,
    marginTop: 10,
  },
});
