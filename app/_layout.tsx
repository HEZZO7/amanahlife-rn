import React, { useEffect } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { getReminderSettings, schedulePrayerNotifications } from '../src/lib/prayerNotifications';
import { getLocalPreferences, refreshAllCategoryReminders } from '../src/lib/notificationPreferences';
import { getUserItem } from '../src/lib/userStorage';
import { configureAmanahReminders, cancelAmanahReminders, DEFAULT_REMINDER_PREFS } from '../src/lib/optInReminders';
import { useLanguage } from '../src/contexts/LanguageContext';
import { useAuth } from '../src/contexts/AuthContext';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  useFonts,
  Tajawal_400Regular, Tajawal_500Medium, Tajawal_700Bold, Tajawal_900Black,
} from '@expo-google-fonts/tajawal';
import { Amiri_400Regular, Amiri_700Bold } from '@expo-google-fonts/amiri';
import { ThemeProvider } from '../src/contexts/ThemeContext';
import { LanguageProvider } from '../src/contexts/LanguageContext';
import { TimeFormatProvider } from '../src/contexts/TimeFormatContext';
import { AuthProvider } from '../src/contexts/AuthContext';
import { SubscriptionProvider } from '../src/contexts/SubscriptionContext';
import { NavBarHeightProvider } from '../src/contexts/NavBarHeightContext';
import { Toaster } from '../src/lib/toast';

const queryClient = new QueryClient();

// Inner component so it can read LanguageContext after providers are mounted.
// I18nManager.forceRTL is applied in LanguageContext on startup, so by the
// time AppShell renders the native RTL state is already correct.
function AppShell() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const userId = user?.id ?? null;

  useEffect(() => {
    getReminderSettings().then((settings) => {
      if (settings.enabled) schedulePrayerNotifications(settings, language === 'ar', userId);
    });
    getLocalPreferences(userId).then((prefs) => {
      refreshAllCategoryReminders(userId, prefs, language === 'ar');
    });
    // Restore only the current signed-in user's explicit opt-in. Never carry
    // a prior account's scheduled adhkar reminders into a new session.
    let cancelled = false;
    (async () => {
      await cancelAmanahReminders();
      if (!userId || cancelled) return;
      const raw = await getUserItem('amanah-adhkar-reminders-v1', userId);
      if (!raw || cancelled) return;
      try {
        const prefs = {...DEFAULT_REMINDER_PREFS, ...JSON.parse(raw)};
        if (prefs.enabled && !cancelled) await configureAmanahReminders(prefs, language === 'ar' ? 'ar' : 'en');
      } catch { /* Corrupt preferences must never schedule notifications. */ }
    })();
    return () => { cancelled = true; };
  }, [language, userId]);

  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="adhkar" />
      </Stack>
      <Toaster />
    </View>
  );
}

export default function RootLayout() {
  useFonts({
    Tajawal_400Regular, Tajawal_500Medium, Tajawal_700Bold, Tajawal_900Black,
    Amiri_400Regular, Amiri_700Bold,
  });

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <LanguageProvider>
              <TimeFormatProvider>
                <AuthProvider>
                  <SubscriptionProvider>
                    <NavBarHeightProvider>
                      <AppShell />
                    </NavBarHeightProvider>
                  </SubscriptionProvider>
                </AuthProvider>
              </TimeFormatProvider>
            </LanguageProvider>
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
