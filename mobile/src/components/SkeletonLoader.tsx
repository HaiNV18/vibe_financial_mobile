import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useAppSettings } from '../context/AppSettingsContext';

interface SkeletonLoaderProps {
  count?: number;
  cardHeight?: number;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  count = 4,
  cardHeight = 112,
}) => {
  const { theme } = useAppSettings();
  const { colors } = theme;
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.9,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <View style={styles.wrapper}>
      {Array.from({ length: count }).map((_, index) => (
        <Animated.View
          key={index}
          style={[
            styles.card,
            {
              height: cardHeight,
              backgroundColor: colors.skeletonBase,
              borderColor: colors.border,
              opacity,
            },
          ]}
        >
          <View style={styles.row}>
            <View style={[styles.badge, { backgroundColor: colors.skeletonHighlight }]} />
            <View style={[styles.smallBar, { backgroundColor: colors.skeletonHighlight }]} />
          </View>
          <View style={[styles.titleBar, { backgroundColor: colors.skeletonHighlight }]} />
          <View style={styles.bottomRow}>
            <View style={[styles.priceBar, { backgroundColor: colors.skeletonHighlight }]} />
            <View style={[styles.priceBar, { backgroundColor: colors.skeletonHighlight }]} />
          </View>
        </Animated.View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    gap: 12,
    paddingTop: 8,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    width: 64,
    height: 20,
    borderRadius: 6,
  },
  smallBar: {
    width: 56,
    height: 16,
    borderRadius: 6,
  },
  titleBar: {
    width: '65%',
    height: 14,
    borderRadius: 6,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  priceBar: {
    width: '44%',
    height: 22,
    borderRadius: 6,
  },
});
