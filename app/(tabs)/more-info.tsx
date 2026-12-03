/**
 * More / Info — mirrors the web footer's Product/Company/Support link
 * structure (app/frontend/public/landing.html footer), since Android had
 * no equivalent. Legal pages (privacy/terms/refund) open the public web
 * URLs (expo-web-browser) since no native screens exist for them.
 * Features/Pricing/Showcase/Testimonials link out to the web landing page
 * — no native equivalents beyond Pricing → Subscription. Blog now opens
 * the native reader (app/(tabs)/blog/) instead of the web URL, since that
 * screen exists as of 2026-08-01 - see PROJECT.md section 0c-2.
 */
import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import * as WebBrowser from 'expo-web-browser';
import { useRouter } from 'expo-router';
import { useLanguage } from '../../src/contexts/LanguageContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useRTL } from '../../src/hooks/useRTL';
import { PageHeader, Card } from '../../src/components/ui';
import { toast } from '../../src/lib/toast';
import { FONT_UI, FONT_UI_MEDIUM, FONT_UI_BOLD } from '../../src/theme/fonts';

const WEB_BASE = 'https://app.amanahlife.com';

const SOCIAL_PROFILES = [
  { name: 'Facebook', url: 'https://www.facebook.com/1486322307890743/', icon: 'M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.891h-2.33v6.987C18.343 21.128 22 16.991 22 12z' },
  { name: 'Instagram', url: 'https://www.instagram.com/amanahlifeofficial/', icon: 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z' },
  { name: 'TikTok', url: 'https://www.tiktok.com/@amanahlife', icon: 'M14 2h3c.2 2 1.8 3.8 4 4v3a7.2 7.2 0 0 1-4-1.3V16a6 6 0 1 1-6-6h1v3h-1a3 3 0 1 0 3 3z' },
  { name: 'Pinterest', url: 'https://www.pinterest.com/amanahlife/', icon: 'M12 2a10 10 0 0 0-3.6 19.3c-.1-.9 0-1.9.2-2.8l1.3-5.5s-.3-.7-.3-1.6c0-1.5.8-2.6 1.8-2.6.9 0 1.3.7 1.3 1.4 0 .9-.6 2.3-.9 3.6-.3 1.1.6 2 1.6 2 1.9 0 3.3-2 3.3-4.9 0-2.6-1.8-4.4-4.4-4.4-3 0-4.8 2.2-4.8 4.6 0 .9.3 1.8.7 2.3l.1.3-.3 1.1c0 .2-.2.3-.4.2-1.5-.7-2.4-2.6-2.4-4.2 0-3.5 2.5-6.7 7.3-6.7 3.8 0 6.7 2.7 6.7 6.3 0 3.8-2.4 6.8-5.7 6.8-1.1 0-2.1-.6-2.5-1.3l-.7 2.6c-.2 1-.9 2.2-1.3 2.9A10 10 0 1 0 12 2z' },
];

export default function MoreInfo() {
  const router = useRouter();
  const { language } = useLanguage();
  const { colors, theme } = useTheme();
  const { rtlText } = useRTL();
  const isAr = language === 'ar';

  const openWeb = (path: string) => {
    // Pages opened in an external browser tab have no access to the app's
    // storage, so the theme/language must be passed explicitly or they fall
    // back to the web's hardcoded defaults (English, dark).
    const [base, hash] = path.split('#');
    const separator = base.includes('?') ? '&' : '?';
    const url = `${WEB_BASE}${base}${separator}lang=${language}&theme=${theme}${hash ? `#${hash}` : ''}`;
    return WebBrowser.openBrowserAsync(url);
  };
  const openMail = () => Linking.openURL('mailto:support@amanahlife.com');
  const openCeoMail = () => Linking.openURL('mailto:CEO@amanahlife.com');

  const sections: { label: string; items: { label: string; onPress: () => void }[] }[] = [
    {
      label: isAr ? 'المنتج' : 'Product',
      items: [
        { label: isAr ? 'المميزات' : 'Features', onPress: () => openWeb('/landing#features') },
        { label: isAr ? 'الأسعار' : 'Pricing', onPress: () => router.push('/(tabs)/subscription' as any) },
        { label: isAr ? 'العرض' : 'Showcase', onPress: () => openWeb('/landing#showcase') },
      ],
    },
    {
      label: isAr ? 'الشركة' : 'Company',
      items: [
        { label: isAr ? 'عنّا' : 'About Us', onPress: () => router.push('/(tabs)/about' as any) },
        { label: isAr ? 'سياسة الخصوصية' : 'Privacy Policy', onPress: () => router.push('/(tabs)/privacy' as any) },
        { label: isAr ? 'شروط الخدمة' : 'Terms of Service', onPress: () => openWeb('/terms') },
        { label: isAr ? 'سياسة الاسترداد' : 'Refund Policy', onPress: () => router.push('/(tabs)/refund' as any) },
        { label: isAr ? 'إفصاح الأفيليت' : 'Affiliate Disclosure', onPress: () => openWeb(isAr ? '/affiliate-disclosure/ar' : '/affiliate-disclosure') },
        { label: isAr ? 'اتصل بنا' : 'Contact Us', onPress: () => openWeb('/contact') },
      ],
    },
    {
      label: isAr ? 'الدعم' : 'Support',
      items: [
        { label: 'support@amanahlife.com', onPress: openMail },
        { label: 'CEO@amanahlife.com', onPress: openCeoMail },
        { label: isAr ? 'مركز المساعدة' : 'Help Center', onPress: () => openWeb('/contact') },
        { label: isAr ? 'المدونة' : 'Blog', onPress: () => router.push('/(tabs)/blog' as any) },
      ],
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader title={isAr ? 'المزيد' : 'More'} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={{ color: colors.textSecondary, fontSize: 13, fontFamily: FONT_UI, lineHeight: 19, marginBottom: 18, ...rtlText }}>
          {isAr
            ? 'رفيقك الذكي الشامل في الحياة. أدر أموالك، تابع عاداتك، خطط لأهدافك، وانمُ روحياً — كل ذلك في تطبيق واحد.'
            : 'Your complete smart life companion. Manage finances, track habits, plan goals, and grow spiritually — all in one app.'}
        </Text>

        {sections.map((section) => (
          <Card key={section.label} style={{ marginBottom: 14 }}>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary, ...rtlText }]}>{section.label}</Text>
            {section.items.map((item, i) => (
              <TouchableOpacity
                key={item.label}
                onPress={item.onPress}
                style={{ paddingVertical: 10, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: colors.border }}
              >
                <Text style={{ color: colors.teal, fontSize: 14, fontFamily: FONT_UI_MEDIUM, ...rtlText }}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </Card>
        ))}

        <Card style={{ marginBottom: 14 }}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary, ...rtlText }]}>
            {isAr ? 'تابع أمانة لايف' : 'Follow AmanahLife'}
          </Text>
          <View style={{ flexDirection: isAr ? 'row-reverse' : 'row', flexWrap: 'wrap', gap: 8 }}>
            {SOCIAL_PROFILES.map(({ name, url, icon }) => (
              <TouchableOpacity
                key={name}
                accessibilityRole="link"
                accessibilityLabel={name}
                style={[styles.socialButton, { borderColor: colors.border }]}
                onPress={() => {
                  void Linking.openURL(url).catch(() => {
                    toast.error(isAr ? 'تعذّر فتح الرابط' : 'Unable to open the link');
                  });
                }}
              >
                <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
                  <Path d={icon} fill={colors.teal} />
                </Svg>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <Text style={{ color: colors.textMuted, fontSize: 11, fontFamily: FONT_UI, textAlign: 'center', marginTop: 8 }}>
          {isAr
            ? '© 2026 أمانة لايف، منتج تابع لشركة LinkoraNet LLC. جميع الحقوق محفوظة.'
            : '© 2026 AmanahLife, a product of LinkoraNet LLC. All rights reserved.'}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40 },
  socialButton: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  sectionLabel: { fontSize: 11, fontFamily: FONT_UI_BOLD, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
});
