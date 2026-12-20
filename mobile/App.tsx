import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import React, { useMemo } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppSettingsProvider, useAppSettings } from './src/context/AppSettingsContext';
import { RootTabs } from './src/navigation/RootTabs';

const AppNavigator: React.FC = () => {
  const { theme, themeMode } = useAppSettings();

  const navTheme = useMemo(() => {
    const base = themeMode === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: theme.colors.gold,
        background: theme.colors.background,
        card: theme.colors.tabBarBg,
        text: theme.colors.textPrimary,
        border: theme.colors.border,
      },
    };
  }, [theme, themeMode]);

  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} />
      <RootTabs />
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AppSettingsProvider>
        <AppNavigator />
      </AppSettingsProvider>
    </SafeAreaProvider>
  );
}
