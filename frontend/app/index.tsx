import React, { useEffect } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { getSettings } from '../src/storage';
import { useTheme } from '../src/ThemeContext';

/**
 * Entry route. Decides where to go (onboarding vs. app) while the native splash
 * stays up, then hides the splash — so the user sees ONE splash, not a second
 * in-app one.
 */
export default function Index() {
  const router = useRouter();
  const { colors } = useTheme();

  useEffect(() => {
    (async () => {
      try {
        const s = await getSettings();
        router.replace(s.onboarded ? '/(tabs)/records' : '/onboarding/currency');
      } finally {
        // Give the target screen a frame to paint, then reveal it.
        setTimeout(() => { SplashScreen.hideAsync().catch(() => {}); }, 80);
      }
    })();
  }, []);

  // Matches the native splash background so any handoff frame is seamless.
  return <View style={{ flex: 1, backgroundColor: colors.bgDeep }} testID="splash-screen" />;
}
