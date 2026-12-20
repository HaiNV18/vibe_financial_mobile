import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppSettings } from '../context/AppSettingsContext';
import { FxScreen } from '../screens/FxScreen';
import { GoldScreen } from '../screens/GoldScreen';
import { OverviewScreen } from '../screens/OverviewScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { StocksScreen } from '../screens/StocksScreen';
import { RootTabParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<
  keyof RootTabParamList,
  { focused: IoniconName; unfocused: IoniconName }
> = {
  Overview: { focused: 'grid', unfocused: 'grid-outline' },
  Gold: { focused: 'diamond', unfocused: 'diamond-outline' },
  Fx: { focused: 'swap-horizontal', unfocused: 'swap-horizontal-outline' },
  Stocks: { focused: 'trending-up', unfocused: 'trending-up-outline' },
  Settings: { focused: 'settings', unfocused: 'settings-outline' },
};

export const RootTabs: React.FC = () => {
  const { theme } = useAppSettings();
  const { colors } = theme;
  const insets = useSafeAreaInsets();

  const bottomPadding = Math.max(insets.bottom, Platform.OS === 'ios' ? 14 : 8);

  return (
    <Tab.Navigator
      initialRouteName="Overview"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.tabBarBg,
          borderTopColor: colors.tabBarBorder,
          borderTopWidth: 1,
          height: 58 + bottomPadding,
          paddingTop: 6,
          paddingBottom: bottomPadding,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          marginTop: 2,
        },
        tabBarIcon: ({ focused, color, size }) => {
          const iconSet = TAB_ICONS[route.name];
          return (
            <Ionicons
              name={focused ? iconSet.focused : iconSet.unfocused}
              size={size - 1}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name="Overview"
        component={OverviewScreen}
        options={{ tabBarLabel: 'Tổng quan' }}
      />
      <Tab.Screen
        name="Gold"
        component={GoldScreen}
        options={{ tabBarLabel: 'Vàng' }}
      />
      <Tab.Screen
        name="Fx"
        component={FxScreen}
        options={{ tabBarLabel: 'Ngoại tệ' }}
      />
      <Tab.Screen
        name="Stocks"
        component={StocksScreen}
        options={{ tabBarLabel: 'Chứng khoán' }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ tabBarLabel: 'Cài đặt' }}
      />
    </Tab.Navigator>
  );
};
