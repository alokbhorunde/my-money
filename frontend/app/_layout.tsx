import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, PlayfairDisplay_600SemiBold, PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
import { Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';
import { ThemeProvider, useTheme } from '../src/ThemeContext';
import { setupNotifications } from '../src/notifications';

// Prevent auto hide until fonts load
SplashScreen.preventAutoHideAsync();

// Configure notifications behavior
setupNotifications();

function AppContent() {
  const { colors, isDark } = useTheme();

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bgDeep }}>
      <SafeAreaProvider>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bgDeep }, animation: 'fade' }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding/currency" />
          <Stack.Screen name="onboarding/reminder" />
          <Stack.Screen name="onboarding/analytics" />
          <Stack.Screen name="onboarding/tutorial" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="add-transaction" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />

          <Stack.Screen name="drawer" options={{ presentation: 'transparentModal', animation: 'fade' }} />
          <Stack.Screen name="account-edit" options={{ presentation: 'transparentModal', animation: 'fade' }} />
          <Stack.Screen name="category-edit" options={{ presentation: 'transparentModal', animation: 'fade' }} />
          <Stack.Screen name="budget-edit" options={{ presentation: 'transparentModal', animation: 'fade' }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({
    PlayfairDisplay_600SemiBold,
    PlayfairDisplay_700Bold,
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) return null;

  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
