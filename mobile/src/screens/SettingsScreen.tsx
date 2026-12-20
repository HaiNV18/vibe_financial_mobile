import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '../components/ScreenHeader';
import { RefreshIntervalMs, useAppSettings } from '../context/AppSettingsContext';
import { marketApi } from '../services/marketApi';
import { clearAllLocalCache } from '../services/storageCache';

const REFRESH_OPTIONS: Array<{ value: RefreshIntervalMs; label: string }> = [
  { value: 0, label: 'Tắt' },
  { value: 30000, label: '30 giây' },
  { value: 60000, label: '1 phút' },
  { value: 300000, label: '5 phút' },
];

export const SettingsScreen: React.FC = () => {
  const {
    theme,
    themeMode,
    goldUnit,
    refreshIntervalMs,
    apiBaseUrl,
    defaultApiBaseUrl,
    customApiBaseUrl,
    setThemeMode,
    setGoldUnit,
    setRefreshIntervalMs,
    setCustomApiBaseUrl,
    resetApiBaseUrl,
  } = useAppSettings();
  const { colors } = theme;

  const [urlInput, setUrlInput] = useState(customApiBaseUrl || apiBaseUrl);
  const [testing, setTesting] = useState(false);
  const [healthStatus, setHealthStatus] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    setUrlInput(customApiBaseUrl || apiBaseUrl);
  }, [customApiBaseUrl, apiBaseUrl]);

  const handleSaveUrl = () => {
    const trimmed = urlInput.trim().replace(/\/+$/, '');
    if (!trimmed) {
      resetApiBaseUrl();
      setHealthStatus({ ok: true, message: `Đã khôi phục mặc định: ${defaultApiBaseUrl}` });
      return;
    }
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      Alert.alert('URL không hợp lệ', 'Vui lòng nhập địa chỉ bắt đầu bằng http:// hoặc https://');
      return;
    }
    setCustomApiBaseUrl(trimmed);
    setHealthStatus({ ok: true, message: `Đã lưu địa chỉ Backend: ${trimmed}` });
  };

  const handleTestConnection = async () => {
    const targetUrl = (urlInput.trim() || apiBaseUrl).replace(/\/+$/, '');
    setTesting(true);
    setHealthStatus(null);
    const start = Date.now();
    try {
      const res = await marketApi.checkHealth(targetUrl);
      const latency = Date.now() - start;
      setHealthStatus({
        ok: true,
        message: `Kết nối thành công (${res.service}) • Độ trễ ${latency} ms`,
      });
    } catch (err) {
      setHealthStatus({
        ok: false,
        message: err instanceof Error ? err.message : 'Không thể kết nối máy chủ',
      });
    } finally {
      setTesting(false);
    }
  };

  const handleClearLocalCache = async () => {
    const removed = await clearAllLocalCache();
    Alert.alert(
      'Đã xóa bộ nhớ đệm thiết bị',
      `Đã dọn dẹp ${removed} mục cache cục bộ. Dữ liệu mới sẽ được tải lại từ máy chủ.`
    );
  };

  const handleClearServerCache = async () => {
    try {
      const res = await marketApi.clearServerCache(apiBaseUrl);
      Alert.alert('Thành công', res.message);
    } catch (err) {
      Alert.alert(
        'Lỗi kết nối',
        err instanceof Error ? err.message : 'Không thể xóa cache máy chủ'
      );
    }
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <ScreenHeader
        title="Cài đặt"
        subtitle="Tùy biến giao diện, kết nối API và bộ nhớ đệm"
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Display Preferences */}
        <Text style={[styles.groupTitle, { color: colors.textMuted }]}>
          HIỂN THỊ & ĐƠN VỊ
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.rowBetween}>
            <View style={styles.rowLabelWrap}>
              <Ionicons name="contrast-outline" size={18} color={colors.gold} />
              <View>
                <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
                  Giao diện hiển thị
                </Text>
                <Text style={[styles.rowDesc, { color: colors.textMuted }]}>
                  Chuyển đổi chế độ Tối / Sáng
                </Text>
              </View>
            </View>
            <View
              style={[
                styles.segment,
                { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
              ]}
            >
              <Pressable
                onPress={() => setThemeMode('dark')}
                style={[
                  styles.segBtn,
                  themeMode === 'dark' && { backgroundColor: colors.gold },
                ]}
              >
                <Text
                  style={[
                    styles.segText,
                    { color: themeMode === 'dark' ? '#090E1A' : colors.textSecondary },
                  ]}
                >
                  Tối
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setThemeMode('light')}
                style={[
                  styles.segBtn,
                  themeMode === 'light' && { backgroundColor: colors.gold },
                ]}
              >
                <Text
                  style={[
                    styles.segText,
                    { color: themeMode === 'light' ? '#090E1A' : colors.textSecondary },
                  ]}
                >
                  Sáng
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={[styles.separator, { backgroundColor: colors.border }]} />

          <View style={styles.rowBetween}>
            <View style={styles.rowLabelWrap}>
              <Ionicons name="scale-outline" size={18} color={colors.gold} />
              <View>
                <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
                  Đơn vị giá vàng mặc định
                </Text>
                <Text style={[styles.rowDesc, { color: colors.textMuted }]}>
                  1 Lượng = 10 Chỉ
                </Text>
              </View>
            </View>
            <View
              style={[
                styles.segment,
                { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
              ]}
            >
              <Pressable
                onPress={() => setGoldUnit('luong')}
                style={[
                  styles.segBtn,
                  goldUnit === 'luong' && { backgroundColor: colors.gold },
                ]}
              >
                <Text
                  style={[
                    styles.segText,
                    { color: goldUnit === 'luong' ? '#090E1A' : colors.textSecondary },
                  ]}
                >
                  Lượng
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setGoldUnit('chi')}
                style={[
                  styles.segBtn,
                  goldUnit === 'chi' && { backgroundColor: colors.gold },
                ]}
              >
                <Text
                  style={[
                    styles.segText,
                    { color: goldUnit === 'chi' ? '#090E1A' : colors.textSecondary },
                  ]}
                >
                  Chỉ
                </Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Auto-Refresh */}
        <Text style={[styles.groupTitle, { color: colors.textMuted }]}>
          TỰ ĐỘNG LÀM MỚI DỮ LIỆU
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.rowDesc, { color: colors.textSecondary, marginBottom: 10 }]}>
            Chu kỳ tự đồng bộ khi ứng dụng đang mở (tự tạm dừng khi ẩn xuống nền):
          </Text>
          <View style={styles.intervalRow}>
            {REFRESH_OPTIONS.map((opt) => {
              const active = refreshIntervalMs === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => setRefreshIntervalMs(opt.value)}
                  style={[
                    styles.intervalChip,
                    {
                      backgroundColor: active ? colors.accentBlue : colors.surfaceMuted,
                      borderColor: active ? colors.accentBlue : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.intervalText,
                      { color: active ? '#080D18' : colors.textSecondary },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Backend Server Connection */}
        <Text style={[styles.groupTitle, { color: colors.textMuted }]}>
          KẾT NỐI MÁY CHỦ BACKEND (NODE.JS + EXPRESS)
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.rowTitle, { color: colors.textPrimary, marginBottom: 4 }]}>
            Địa chỉ API Server
          </Text>
          <Text style={[styles.rowDesc, { color: colors.textMuted, marginBottom: 10 }]}>
            Tự động nhận diện: {defaultApiBaseUrl}
          </Text>

          <TextInput
            value={urlInput}
            onChangeText={setUrlInput}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="http://192.168.1.x:4000"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.urlInput,
              {
                backgroundColor: colors.surfaceMuted,
                borderColor: colors.border,
                color: colors.textPrimary,
              },
            ]}
          />

          <View style={styles.btnRow}>
            <Pressable
              onPress={handleSaveUrl}
              style={({ pressed }) => [
                styles.primaryBtn,
                { backgroundColor: colors.gold, opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <Text style={styles.primaryBtnText}>Lưu địa chỉ</Text>
            </Pressable>

            <Pressable
              onPress={handleTestConnection}
              disabled={testing}
              style={({ pressed }) => [
                styles.secondaryBtn,
                {
                  backgroundColor: colors.accentBlueSoft,
                  borderColor: colors.accentBlue,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              {testing ? (
                <ActivityIndicator size="small" color={colors.accentBlue} />
              ) : (
                <Text style={[styles.secondaryBtnText, { color: colors.accentBlue }]}>
                  Kiểm tra kết nối
                </Text>
              )}
            </Pressable>
          </View>

          {customApiBaseUrl ? (
            <Pressable onPress={resetApiBaseUrl} style={styles.resetLink}>
              <Text style={[styles.resetLinkText, { color: colors.textMuted }]}>
                Khôi phục tự động nhận diện LAN
              </Text>
            </Pressable>
          ) : null}

          {healthStatus ? (
            <View
              style={[
                styles.healthBox,
                {
                  backgroundColor: healthStatus.ok
                    ? colors.positiveSoft
                    : colors.negativeSoft,
                },
              ]}
            >
              <Ionicons
                name={healthStatus.ok ? 'checkmark-circle' : 'alert-circle'}
                size={16}
                color={healthStatus.ok ? colors.positive : colors.negative}
              />
              <Text
                style={[
                  styles.healthText,
                  { color: healthStatus.ok ? colors.positive : colors.negative },
                ]}
              >
                {healthStatus.message}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Cache Management */}
        <Text style={[styles.groupTitle, { color: colors.textMuted }]}>
          QUẢN LÝ BỘ NHỚ ĐỆM (CACHE)
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.btnRow}>
            <Pressable
              onPress={handleClearLocalCache}
              style={({ pressed }) => [
                styles.outlineBtn,
                { borderColor: colors.borderStrong, opacity: pressed ? 0.75 : 1 },
              ]}
            >
              <Ionicons name="trash-outline" size={15} color={colors.textPrimary} />
              <Text style={[styles.outlineBtnText, { color: colors.textPrimary }]}>
                Xóa cache máy
              </Text>
            </Pressable>

            <Pressable
              onPress={handleClearServerCache}
              style={({ pressed }) => [
                styles.outlineBtn,
                { borderColor: colors.borderStrong, opacity: pressed ? 0.75 : 1 },
              ]}
            >
              <Ionicons name="server-outline" size={15} color={colors.textPrimary} />
              <Text style={[styles.outlineBtnText, { color: colors.textPrimary }]}>
                Xóa cache server
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Data Sources */}
        <Text style={[styles.groupTitle, { color: colors.textMuted }]}>
          NGUỒN DỮ LIỆU CÔNG KHAI
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.sourceItem}>
            <Text style={[styles.sourceName, { color: colors.goldText }]}>
              • Module Vàng: iGold VN Public API
            </Text>
            <Text style={[styles.sourceUrl, { color: colors.textMuted }]}>
              GET https://api.igoldvn.com/api/v1/public/prices/latest
            </Text>
          </View>
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <View style={styles.sourceItem}>
            <Text style={[styles.sourceName, { color: colors.accentBlue }]}>
              • Module Ngoại tệ: Frankfurter API v2
            </Text>
            <Text style={[styles.sourceUrl, { color: colors.textMuted }]}>
              GET https://api.frankfurter.dev/v2/rates?base=USD&quotes=VND
            </Text>
          </View>
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <View style={styles.sourceItem}>
            <Text style={[styles.sourceName, { color: colors.positive }]}>
              • Module Chứng khoán: Extensible Provider Adapter
            </Text>
            <Text style={[styles.sourceUrl, { color: colors.textMuted }]}>
              Kiến trúc tách lớp sẵn sàng kết nối SSI FastConnect / TCBS API
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  groupTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    paddingHorizontal: 18,
    marginTop: 8,
    marginBottom: 8,
  },
  card: {
    marginHorizontal: 16,
    marginBottom: 14,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  rowLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  rowDesc: {
    fontSize: 12,
    marginTop: 1,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 12,
  },
  segment: {
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: 1,
    padding: 2,
  },
  segBtn: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
  },
  segText: {
    fontSize: 12,
    fontWeight: '700',
  },
  intervalRow: {
    flexDirection: 'row',
    gap: 8,
  },
  intervalChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  intervalText: {
    fontSize: 12,
    fontWeight: '700',
  },
  urlInput: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 42,
    borderRadius: 10,
  },
  primaryBtnText: {
    color: '#090E1A',
    fontSize: 13,
    fontWeight: '800',
  },
  secondaryBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  resetLink: {
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  resetLinkText: {
    fontSize: 12,
    textDecorationLine: 'underline',
  },
  healthBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    padding: 10,
    borderRadius: 10,
  },
  healthText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
  },
  outlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
  },
  outlineBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  sourceItem: {
    gap: 3,
  },
  sourceName: {
    fontSize: 13,
    fontWeight: '700',
  },
  sourceUrl: {
    fontSize: 11,
  },
});
