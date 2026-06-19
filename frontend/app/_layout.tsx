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
import { Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Prevent auto hide until fonts load
SplashScreen.preventAutoHideAsync();

// Configure notifications behavior
setupNotifications();

function AppContent() {
  const { colors, isDark } = useTheme();
  const router = useRouter();

  useEffect(() => {
    // Listener for notification responses (user taps notification or actions)
    const subscription = Notifications.addNotificationResponseReceivedListener(async (response) => {
      const { actionIdentifier } = response;
      const notificationId = response.notification.request.identifier;
      
      try {
        await AsyncStorage.setItem('last_handled_notification_id', notificationId);
      } catch (e) {
        console.error('Failed to save last handled notification ID:', e);
      }

      const data = response.notification.request.content.data as Record<string, any> | undefined;

      if (
        actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER ||
        actionIdentifier === 'add_expense'
      ) {
        const url = (data?.url as string) || 'myfin://add';
        Linking.openURL(url).catch((err) => {
          console.error('Failed to open notification deep link url:', err);
          router.push('/add-transaction');
        });
      }
    });

    // Check if the app was launched from a notification response (cold start)
    Notifications.getLastNotificationResponseAsync().then(async (response) => {
      if (response) {
        const { actionIdentifier } = response;
        const notificationId = response.notification.request.identifier;

        // Check if we've already handled this notification
        try {
          const lastHandledId = await AsyncStorage.getItem('last_handled_notification_id');
          if (lastHandledId === notificationId) {
            return; // Already handled, do not navigate again
          }
        } catch (e) {
          console.error('Failed to read last handled notification ID:', e);
        }

        const data = response.notification.request.content.data as Record<string, any> | undefined;

        if (
          actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER ||
          actionIdentifier === 'add_expense'
        ) {
          try {
            await AsyncStorage.setItem('last_handled_notification_id', notificationId);
          } catch (e) {
            console.error('Failed to save last handled notification ID:', e);
          }

          const url = (data?.url as string) || 'myfin://add';
          Linking.openURL(url).catch((err) => {
            console.error('Failed to open launch notification deep link url:', err);
            router.push('/add-transaction');
          });
        }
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
          <Stack.Screen name="settings" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="backup-restore" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="export-records" options={{ animation: 'slide_from_right' }} />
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
