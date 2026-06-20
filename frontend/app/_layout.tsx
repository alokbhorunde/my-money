import React, { useEffect } from 'react';
import { Stack, useRouter } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { SpaceGrotesk_500Medium, SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold } from '@expo-google-fonts/manrope';
import { JetBrainsMono_500Medium, JetBrainsMono_600SemiBold, JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono';
import * as SplashScreen from 'expo-splash-screen';
import { ThemeProvider, useTheme } from '../src/ThemeContext';
import { setupNotifications } from '../src/notifications';
import * as Notifications from 'expo-notifications';

// Prevent auto hide until fonts load + initial route is decided (see index.tsx)
SplashScreen.preventAutoHideAsync();

// Configure notifications behavior
setupNotifications();

function AppContent() {
  const { colors, isDark } = useTheme();
  const router = useRouter();

  useEffect(() => {
    // Only navigate when the user actually TAPS the reminder notification (or its
    // "+ Add expense" action). We intentionally do NOT replay
    // getLastNotificationResponseAsync() on cold start — on Android it returns a
    // stale response from a previous session and was wrongly opening Add Transaction
    // on every launch.
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const { actionIdentifier } = response;
      if (
        actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER ||
        actionIdentifier === 'add_expense'
      ) {
        router.push('/add-transaction');
      }
    });

    return () => {
      subscription.remove();
    };
  }, [router]);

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
          <Stack.Screen name="settings" options={{ animation: 'slide_from_left' }} />
          <Stack.Screen name="backup-restore" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="export-records" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="help" options={{ animation: 'slide_from_right' }} />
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
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    JetBrainsMono_500Medium,
    JetBrainsMono_600SemiBold,
    JetBrainsMono_700Bold,
  });

  // Keep the native splash visible until fonts are ready AND index.tsx has decided
  // the initial route — index calls SplashScreen.hideAsync() once it navigates.
  if (!loaded) return null;

  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
