import React, { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { WebView } from 'react-native-webview';
import { PageHeader } from '../../src/components/ui';
import { useLanguage } from '../../src/contexts/LanguageContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { toast } from '../../src/lib/toast';

const ORIGIN = 'https://app.amanahlife.com';
const WEALTH_PATH = /^\/wealth(?:\/(?:ar\/)?[a-z0-9-]+)?\/?$/;
const PUBLIC_PATHS = new Set([
  '/about', '/about/ar', '/privacy', '/privacy/ar', '/terms', '/refund',
  '/affiliate-disclosure', '/affiliate-disclosure/ar', '/contact',
]);
const SOCIAL_HOSTS = new Set([
  'www.facebook.com', 'www.instagram.com', 'www.tiktok.com', 'www.pinterest.com',
]);

// React Router handles same-origin links without a page load. Send links
// leaving Wealth through normal navigation so the native URL handler sees them.
const FORWARD_WEB_LINKS = `
  document.addEventListener('click', function (event) {
    const link = event.target.closest?.('a[href]');
    if (!link || !/^https?:/.test(link.href)) return;
    const url = new URL(link.href);
    if (url.origin === location.origin && !${WEALTH_PATH}.test(url.pathname)) {
      event.preventDefault();
      event.stopPropagation();
      location.assign(url.href);
    }
  }, true);
  true;
`;

function isWealthPage(url: URL) {
  return url.origin === ORIGIN && WEALTH_PATH.test(url.pathname);
}

export default function WealthScreen() {
  const router = useRouter();
  const { language } = useLanguage();
  const { colors, theme } = useTheme();
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const isAr = language === 'ar';
  const title = isAr ? 'أمانة ويلث' : 'AmanahWealth';
  const preferences = `lang=${language}&theme=${theme}`;
  const source = `${ORIGIN}/wealth/?${preferences}`;
  const showLinkError = () => toast.error(isAr ? 'تعذّر فتح الرابط' : 'Unable to open the link');

  const allowNavigation = (href: string) => {
    let url: URL;
    try {
      url = new URL(href);
    } catch {
      return false;
    }
    if (isWealthPage(url)) return true;

    if (url.origin === ORIGIN) {
      const path = url.pathname.replace(/\/$/, '');
      if (path === '') {
        router.replace('/(tabs)/');
      } else if (path === '/pricing') {
        router.push('/(tabs)/subscription');
      } else if (PUBLIC_PATHS.has(path)) {
        void WebBrowser.openBrowserAsync(`${ORIGIN}${path}?${preferences}`).catch(showLinkError);
      }
    } else if (
      (url.protocol === 'https:' && SOCIAL_HOSTS.has(url.hostname) && !url.port && !url.username && !url.password)
      || href === 'mailto:support@amanahlife.com'
    ) {
      void Linking.openURL(href).catch(showLinkError);
    }
    return false;
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader icon="💹" title={title} />
      {failed ? (
        <View style={[styles.center, { backgroundColor: colors.bg }]}>
          <Text style={{ color: colors.textSecondary, textAlign: 'center' }}>
            {isAr ? 'تعذّر تحميل أمانة ويلث. تحقق من اتصال الإنترنت.' : 'Unable to load AmanahWealth. Check your internet connection.'}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setFailed(false);
              setAttempt((value) => value + 1);
            }}
          >
            <Text style={{ color: colors.teal }}>{isAr ? 'إعادة المحاولة' : 'Try again'}</Text>
          </Pressable>
        </View>
      ) : (
        <WebView
          key={`${source}-${attempt}`}
          source={{ uri: source }}
          style={{ backgroundColor: colors.bg }}
          originWhitelist={['*']}
          onShouldStartLoadWithRequest={({ url }) => allowNavigation(url)}
          onOpenWindow={({ nativeEvent }) => { allowNavigation(nativeEvent.targetUrl); }}
          injectedJavaScript={FORWARD_WEB_LINKS}
          mixedContentMode="never"
          allowFileAccess={false}
          thirdPartyCookiesEnabled={false}
          startInLoadingState
          renderLoading={() => (
            <View style={[styles.loading, { backgroundColor: colors.bg }]}>
              <ActivityIndicator color={colors.teal} accessibilityLabel={isAr ? 'جارٍ التحميل' : 'Loading'} />
            </View>
          )}
          onError={() => setFailed(true)}
          onHttpError={({ nativeEvent }) => {
            if (nativeEvent.url === source) setFailed(true);
          }}
          onRenderProcessGone={() => setFailed(true)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  loading: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
});
