import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { colorScheme } from 'react-native';
import React, { useState } from 'react';
import { SplashScreen } from '@/components/splash-screen';

import AppTabs from '@/components/app-tabs';

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState<boolean>(true);

  if (showSplash) {
    return (
      <SplashScreen
        onFinish={() => setShowSplash(false)}
      />
    );
  }
  return(
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AppTabs />
    </ThemeProvider>
  );
}