import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppSettings } from '../context/AppSettingsContext';

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
  variant?: 'inline' | 'fullscreen';
  tone?: 'error' | 'warning';
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({
  message,
  onRetry,
  variant = 'inline',
  tone = 'error',
}) => {
  const { theme } = useAppSettings();
  const { colors } = theme;

  const accent = tone === 'warning' ? colors.warning : colors.negative;
  const softBg = tone === 'warning' ? colors.warningSoft : colors.negativeSoft;

  if (variant === 'fullscreen') {
    return (
      <View style={styles.fullContainer}>
        <View style={[styles.iconCircle, { backgroundColor: softBg }]}>
          <Ionicons name="cloud-offline-outline" size={34} color={accent} />
        </View>
        <Text style={[styles.fullTitle, { color: colors.textPrimary }]}>
          Không thể tải dữ liệu thị trường
        </Text>
        <Text style={[styles.fullMessage, { color: colors.textSecondary }]}>{message}</Text>
        <Text style={[styles.hintText, { color: colors.textMuted }]}>
          Mẹo: Mở tab Cài đặt để kiểm tra hoặc chỉnh địa chỉ máy chủ Backend nếu đang chạy qua Expo Go.
        </Text>
        {onRetry ? (
          <Pressable
            onPress={onRetry}
            style={({ pressed }) => [
              styles.primaryRetryBtn,
              { backgroundColor: colors.gold, opacity: pressed ? 0.82 : 1 },
            ]}
          >
            <Ionicons name="refresh" size={16} color="#090E1A" />
            <Text style={styles.primaryRetryText}>Thử kết nối lại</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  return (
    <View
      style={[
        styles.inlineCard,
        {
          backgroundColor: softBg,
          borderColor: accent,
        },
      ]}
    >
      <Ionicons
        name={tone === 'warning' ? 'alert-circle-outline' : 'warning-outline'}
        size={18}
        color={accent}
        style={styles.inlineIcon}
      />
      <Text style={[styles.inlineText, { color: colors.textPrimary }]} numberOfLines={3}>
        {message}
      </Text>
      {onRetry ? (
        <Pressable
          onPress={onRetry}
          style={({ pressed }) => [
            styles.inlineBtn,
            { backgroundColor: accent, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Text style={styles.inlineBtnText}>Thử lại</Text>
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  inlineCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  inlineIcon: {
    flexShrink: 0,
  },
  inlineText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '500',
  },
  inlineBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  inlineBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  fullContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 48,
  },
  iconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  fullTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  fullMessage: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 10,
  },
  hintText: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
  },
  primaryRetryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  primaryRetryText: {
    color: '#090E1A',
    fontSize: 14,
    fontWeight: '800',
  },
});
