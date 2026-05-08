import React from 'react';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#3F3E3B' }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#3F3E3B' }, animation: 'fade' }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding/currency" />
          <Stack.Screen name="onboarding/reminder" />
          <Stack.Screen name="onboarding/analytics" />
          <Stack.Screen name="onboarding/tutorial" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="add-transaction" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="voice" options={{ presentation: 'transparentModal', animation: 'fade' }} />
          <Stack.Screen name="drawer" options={{ presentation: 'transparentModal', animation: 'fade' }} />
          <Stack.Screen name="account-edit" options={{ presentation: 'transparentModal', animation: 'fade' }} />
          <Stack.Screen name="category-edit" options={{ presentation: 'transparentModal', animation: 'fade' }} />
          <Stack.Screen name="budget-edit" options={{ presentation: 'transparentModal', animation: 'fade' }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
