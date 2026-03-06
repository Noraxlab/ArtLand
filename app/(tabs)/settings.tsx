import React, { useState } from 'react';
import {
  StyleSheet, Text, View, ScrollView, Pressable, Platform, Linking, ActivityIndicator,
} from 'react-native';
import { Ionicons, Feather, MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { useTheme } from '@/lib/theme';
import { useLanguage, Language } from '@/lib/i18n';
import { useCustomLibrary } from '@/lib/custom-library';
import { useFavorites } from '@/lib/favorites';
import { useSubscription } from '@/lib/subscription';
import { useFontManager } from '@/lib/font-manager';
import { useToast } from '@/lib/toast';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';

type ThemeMode = 'light' | 'dark' | 'system';

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>{title}</Text>
      <View style={[styles.sectionContent, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        {children}
      </View>
    </View>
  );
}

function SettingsRow({ icon, iconColor, label, value, onPress, showChevron = true, isLast = false, rightElement }: {
  icon: React.ReactNode; iconColor: string; label: string; value?: string;
  onPress?: () => void; showChevron?: boolean; isLast?: boolean; rightElement?: React.ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { borderBottomWidth: isLast ? 0 : 1, borderBottomColor: colors.border, opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <View style={[styles.rowIcon, { backgroundColor: iconColor + '20' }]}>
        {icon}
      </View>
      <View style={styles.rowContent}>
        <Text style={[styles.rowLabel, { color: colors.text, fontFamily: 'Inter_400Regular' }]}>{label}</Text>
        {value && (
          <Text style={[styles.rowValue, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>{value}</Text>
        )}
      </View>
      {rightElement ? rightElement : showChevron ? <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} /> : null}
    </Pressable>
  );
}

export default function SettingsScreen() {
  const { colors, mode, setMode, isDark } = useTheme();
  const { t, language, setLanguage } = useLanguage();
  const { customFonts, customBackgrounds, addCustomFont, removeCustomFont, addCustomBackground, removeCustomBackground } = useCustomLibrary();
  const { favorites, clearFavorites } = useFavorites();
  const { isPremium, currentPlan } = useSubscription();
  const { allFonts, downloadFont } = useFontManager();
  const { showToast } = useToast();
  const insets = useSafeAreaInsets();
  const [showTheme, setShowTheme] = useState(false);
  const [showLang, setShowLang] = useState(false);
  const [showFonts, setShowFonts] = useState(false);
  const [showCustomFonts, setShowCustomFonts] = useState(false);
  const [showCustomBgs, setShowCustomBgs] = useState(false);

  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const themeLabel = mode === 'light' ? t('light') : mode === 'dark' ? t('dark') : t('system');
  const langLabel = language === 'en' ? t('english') : language === 'bn' ? t('bangla') : t('hindi');

  const handleClearCache = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(k => !k.startsWith('@artland_'));
      if (cacheKeys.length > 0) {
        await AsyncStorage.multiRemove(cacheKeys);
      }
      showToast(t('cacheCleared'), 'success');
    } catch {
      showToast(t('cacheCleared'), 'success');
    }
  };

  const handleUploadFont = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['font/ttf', 'font/otf', 'application/octet-stream'],
        copyToCacheDirectory: true,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const name = asset.name.replace(/\.(ttf|otf)$/i, '');
        addCustomFont({ name, uri: asset.uri });
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        showToast(language === 'en' ? 'Font uploaded!' : language === 'bn' ? 'ফন্ট আপলোড হয়েছে!' : 'फॉन्ट अपलोड हो गया!', 'success');
      }
    } catch {
      showToast(language === 'en' ? 'Failed to load font' : language === 'bn' ? 'ফন্ট লোড ব্যর্থ' : 'फॉन्ट लोड विफल', 'error');
    }
  };

  const handleUploadBackground = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.9,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const name = 'BG_' + Date.now().toString().slice(-6);
        addCustomBackground({ name, uri: asset.uri });
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        showToast(language === 'en' ? 'Background uploaded!' : language === 'bn' ? 'ব্যাকগ্রাউন্ড আপলোড হয়েছে!' : 'बैकग्राउंड अपलोड हो गया!', 'success');
      }
    } catch {
      showToast(language === 'en' ? 'Failed to load image' : language === 'bn' ? 'ছবি লোড ব্যর্থ' : 'छवि लोड विफल', 'error');
    }
  };

  const handleDeleteFont = (id: string) => {
    removeCustomFont(id);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    showToast(language === 'en' ? 'Font removed' : language === 'bn' ? 'ফন্ট সরানো হয়েছে' : 'फॉन्ट हटाया गया', 'info');
  };

  const handleDeleteBg = (id: string) => {
    removeCustomBackground(id);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    showToast(language === 'en' ? 'Background removed' : language === 'bn' ? 'ব্যাকগ্রাউন্ড সরানো হয়েছে' : 'बैकग्राउंड हटाया गया', 'info');
  };

  const handleDownloadFont = async (fontId: string) => {
    showToast(language === 'en' ? 'Downloading...' : language === 'bn' ? 'ডাউনলোড হচ্ছে...' : 'डाउनलोड हो रहा है...', 'info');
    try {
      await downloadFont(fontId);
      showToast(language === 'en' ? 'Font downloaded!' : language === 'bn' ? 'ফন্ট ডাউনলোড হয়েছে!' : 'फॉन्ट डाउनलोड हो गया!', 'success');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      showToast(language === 'en' ? 'Download failed' : language === 'bn' ? 'ডাউনলোড ব্যর্থ' : 'डाउनलोड विफल', 'error');
    }
  };

  const themeOptions: { value: ThemeMode; label: string; icon: string }[] = [
    { value: 'light', label: t('light'), icon: 'sunny-outline' },
    { value: 'dark', label: t('dark'), icon: 'moon-outline' },
    { value: 'system', label: t('system'), icon: 'phone-portrait-outline' },
  ];

  const langOptions: { value: Language; label: string }[] = [
    { value: 'en', label: 'English' },
    { value: 'bn', label: 'বাংলা' },
    { value: 'hi', label: 'हिंदी' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + webTopInset + 16, paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.appHeader}>
          <LinearGradient
            colors={['#F59E0B', '#EF4444', '#EC4899']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.appIconGradient}
          >
            <Text style={styles.appIconLetter}>A</Text>
          </LinearGradient>
          <View style={styles.appHeaderText}>
            <Text style={[styles.appHeaderName, { color: colors.text }]}>ArtLand</Text>
            <Text style={[styles.appHeaderVersion, { color: colors.textTertiary }]}>v1.0.0</Text>
          </View>
        </View>

        <Text style={[styles.title, { color: colors.text }]}>{t('settings')}</Text>

        {!isPremium ? (
          <Pressable
            onPress={() => { router.push('/paywall'); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); }}
            style={{ marginBottom: 20, borderRadius: 16, overflow: 'hidden' }}
          >
            <LinearGradient
              colors={['#F59E0B', '#EF4444', '#EC4899']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 20, gap: 12 }}
            >
              <Ionicons name="diamond" size={28} color="#fff" />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 17, fontFamily: 'Poppins_700Bold', color: '#fff' }}>
                  {language === 'bn' ? 'Pro তে আপগ্রেড করুন' : language === 'hi' ? 'Pro में अपग्रेड करें' : 'Upgrade to Pro'}
                </Text>
                <Text style={{ fontSize: 12, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.8)' }}>
                  {language === 'bn' ? 'সব ফিচার আনলক করুন' : language === 'hi' ? 'सभी फीचर अनलॉक करें' : 'Unlock all features, remove ads'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color="#fff" />
            </LinearGradient>
          </Pressable>
        ) : (
          <View style={[styles.premiumActive, { backgroundColor: '#22C55E15', borderColor: '#22C55E' }]}>
            <Ionicons name="diamond" size={22} color="#22C55E" />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={{ fontSize: 15, fontFamily: 'Inter_600SemiBold', color: '#22C55E' }}>
                {language === 'bn' ? 'প্রিমিয়াম সক্রিয়' : language === 'hi' ? 'प्रीमियम सक्रिय' : 'Premium Active'}
              </Text>
              <Text style={{ fontSize: 12, fontFamily: 'Inter_400Regular', color: colors.textSecondary }}>
                {currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1)} plan
              </Text>
            </View>
            <Pressable onPress={() => router.push('/paywall')}>
              <Ionicons name="settings-outline" size={20} color={colors.textSecondary} />
            </Pressable>
          </View>
        )}

        <SettingsSection title={t('theme').toUpperCase()}>
          <SettingsRow
            icon={<Ionicons name={isDark ? "moon" : "sunny"} size={18} color={colors.primary} />}
            iconColor={colors.primary}
            label={t('theme')}
            value={themeLabel}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowTheme(!showTheme); }}
            isLast={!showTheme}
          />
          {showTheme && themeOptions.map((opt, i) => (
            <Pressable
              key={opt.value}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setMode(opt.value);
                setShowTheme(false);
                showToast(
                  language === 'en' ? `Theme changed to ${opt.label}` : language === 'bn' ? `থিম পরিবর্তন: ${opt.label}` : `थीम बदला: ${opt.label}`,
                  'success'
                );
              }}
              style={[
                styles.optionRow,
                { borderBottomWidth: i === themeOptions.length - 1 ? 0 : 1, borderBottomColor: colors.border },
              ]}
            >
              <View style={styles.optionRowInner}>
                <Ionicons name={opt.icon as any} size={18} color={colors.textSecondary} />
                <Text style={[styles.optionText, { color: colors.text, fontFamily: 'Inter_400Regular' }]}>{opt.label}</Text>
              </View>
              {mode === opt.value && <Ionicons name="checkmark-circle" size={22} color={colors.primary} />}
            </Pressable>
          ))}
        </SettingsSection>

        <SettingsSection title={t('language').toUpperCase()}>
          <SettingsRow
            icon={<Ionicons name="language" size={18} color="#F59E0B" />}
            iconColor="#F59E0B"
            label={t('language')}
            value={langLabel}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowLang(!showLang); }}
            isLast={!showLang}
          />
          {showLang && langOptions.map((opt, i) => (
            <Pressable
              key={opt.value}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setLanguage(opt.value);
                setShowLang(false);
                showToast(
                  language === 'en' ? `Language changed to ${opt.label}` : language === 'bn' ? `ভাষা পরিবর্তন: ${opt.label}` : `भाषा बदली: ${opt.label}`,
                  'success'
                );
              }}
              style={[
                styles.optionRow,
                { borderBottomWidth: i === langOptions.length - 1 ? 0 : 1, borderBottomColor: colors.border },
              ]}
            >
              <Text style={[styles.optionText, { color: colors.text, fontFamily: 'Inter_400Regular' }]}>{opt.label}</Text>
              {language === opt.value && <Ionicons name="checkmark-circle" size={22} color={colors.primary} />}
            </Pressable>
          ))}
        </SettingsSection>

        <SettingsSection title={t('fontManager').toUpperCase()}>
          <SettingsRow
            icon={<MaterialCommunityIcons name="format-font" size={18} color="#8B5CF6" />}
            iconColor="#8B5CF6"
            label={t('fontManager')}
            value={`${allFonts.length} ${language === 'en' ? 'fonts' : language === 'bn' ? 'টি ফন্ট' : 'फ़ॉन्ट'}`}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowFonts(!showFonts); }}
            isLast={!showFonts}
          />
          {showFonts && (
            <View style={styles.fontsList}>
              {allFonts.map((font, i) => {
                const canUseFont = font.isBuiltIn || font.status === 'downloaded';
                return (
                  <View
                    key={font.id}
                    style={[
                      styles.fontRow,
                      { borderBottomWidth: i === allFonts.length - 1 ? 0 : 1, borderBottomColor: colors.border },
                    ]}
                  >
                    <View style={styles.fontInfo}>
                      <View style={styles.fontNameRow}>
                        <Text style={[styles.fontName, { color: colors.text }]} numberOfLines={1}>
                          {font.name}
                        </Text>
                        {font.language !== 'all' && (
                          <View style={[styles.langBadge, { backgroundColor: colors.primary + '20' }]}>
                            <Text style={[styles.langBadgeText, { color: colors.primary }]}>
                              {font.language === 'bn' ? 'BN' : 'HI'}
                            </Text>
                          </View>
                        )}
                      </View>
                      <Text
                        style={[
                          styles.fontSample,
                          { color: colors.textSecondary, fontFamily: canUseFont ? font.family : undefined },
                        ]}
                        numberOfLines={1}
                      >
                        {font.sampleText}
                      </Text>
                    </View>
                    <View style={styles.fontActions}>
                      {font.isBuiltIn ? (
                        <View style={styles.builtInBadge}>
                          <Text style={styles.builtInText}>Built-in</Text>
                        </View>
                      ) : font.status === 'available' ? (
                        <Pressable onPress={() => handleDownloadFont(font.id)} hitSlop={8}>
                          <Ionicons name="cloud-download-outline" size={22} color={colors.primary} />
                        </Pressable>
                      ) : font.status === 'downloading' ? (
                        <ActivityIndicator size="small" color={colors.primary} />
                      ) : font.status === 'downloaded' ? (
                        <Ionicons name="checkmark-circle" size={22} color="#22C55E" />
                      ) : (
                        <Pressable onPress={() => handleDownloadFont(font.id)} hitSlop={8}>
                          <Ionicons name="reload-circle" size={22} color="#EF4444" />
                        </Pressable>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </SettingsSection>

        <SettingsSection title={t('myLibrary').toUpperCase()}>
          <SettingsRow
            icon={<MaterialIcons name="font-download" size={18} color="#8B5CF6" />}
            iconColor="#8B5CF6"
            label={t('customFonts')}
            value={`${customFonts.length} ${language === 'en' ? 'uploaded' : language === 'bn' ? 'টি আপলোড' : 'अपलोड'}`}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowCustomFonts(!showCustomFonts); }}
          />
          {showCustomFonts && (
            <View style={styles.librarySection}>
              <Pressable
                onPress={handleUploadFont}
                style={({ pressed }) => [styles.uploadBtn, { backgroundColor: '#8B5CF620', opacity: pressed ? 0.7 : 1 }]}
              >
                <Ionicons name="cloud-upload-outline" size={18} color="#8B5CF6" />
                <Text style={[styles.uploadBtnText, { color: '#8B5CF6' }]}>{t('uploadFont')} (.ttf / .otf)</Text>
              </Pressable>
              {customFonts.map(font => (
                <View key={font.id} style={[styles.libraryItem, { borderBottomColor: colors.border }]}>
                  <View style={styles.libraryItemInfo}>
                    <MaterialIcons name="text-fields" size={16} color={colors.textSecondary} />
                    <Text style={[styles.libraryItemName, { color: colors.text }]} numberOfLines={1}>
                      {font.name}
                    </Text>
                  </View>
                  <Pressable onPress={() => handleDeleteFont(font.id)} hitSlop={8}>
                    <Ionicons name="trash-outline" size={18} color="#EF4444" />
                  </Pressable>
                </View>
              ))}
              {customFonts.length === 0 && (
                <Text style={[styles.emptyLibrary, { color: colors.textTertiary }]}>
                  {language === 'en' ? 'No custom fonts yet' : language === 'bn' ? 'কোনো কাস্টম ফন্ট নেই' : 'कोई कस्टम फॉन्ट नहीं'}
                </Text>
              )}
            </View>
          )}
          <SettingsRow
            icon={<Ionicons name="image-outline" size={18} color="#EC4899" />}
            iconColor="#EC4899"
            label={t('customBackgrounds')}
            value={`${customBackgrounds.length} ${language === 'en' ? 'saved' : language === 'bn' ? 'টি সংরক্ষিত' : 'सहेजे'}`}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowCustomBgs(!showCustomBgs); }}
          />
          {showCustomBgs && (
            <View style={styles.librarySection}>
              <Pressable
                onPress={handleUploadBackground}
                style={({ pressed }) => [styles.uploadBtn, { backgroundColor: '#EC489920', opacity: pressed ? 0.7 : 1 }]}
              >
                <Ionicons name="add-circle-outline" size={18} color="#EC4899" />
                <Text style={[styles.uploadBtnText, { color: '#EC4899' }]}>{t('uploadBackground')}</Text>
              </Pressable>
              {customBackgrounds.length > 0 && (
                <View style={styles.bgGrid}>
                  {customBackgrounds.map(bg => (
                    <Pressable
                      key={bg.id}
                      onLongPress={() => handleDeleteBg(bg.id)}
                      style={styles.bgGridItem}
                    >
                      <Image source={{ uri: bg.uri }} style={styles.bgGridImage} />
                      <Pressable
                        onPress={() => handleDeleteBg(bg.id)}
                        style={styles.bgDeleteBtn}
                      >
                        <Ionicons name="close-circle" size={20} color="#EF4444" />
                      </Pressable>
                    </Pressable>
                  ))}
                </View>
              )}
              {customBackgrounds.length === 0 && (
                <Text style={[styles.emptyLibrary, { color: colors.textTertiary }]}>
                  {language === 'en' ? 'No custom backgrounds yet' : language === 'bn' ? 'কোনো কাস্টম ব্যাকগ্রাউন্ড নেই' : 'कोई कस्टम बैकग्राउंड नहीं'}
                </Text>
              )}
            </View>
          )}
          <SettingsRow
            icon={<Ionicons name="heart" size={18} color="#EF4444" />}
            iconColor="#EF4444"
            label={t('favorites')}
            value={`${favorites.length}`}
            onPress={() => {
              if (favorites.length > 0) {
                clearFavorites();
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                showToast(
                  language === 'en' ? 'Favorites cleared' : language === 'bn' ? 'সব প্রিয় মুছে গেছে' : 'सभी पसंदीदा साफ़ हो गए',
                  'success'
                );
              }
            }}
            showChevron={false}
            isLast
          />
        </SettingsSection>

        <SettingsSection title={language === 'en' ? 'GENERAL' : language === 'bn' ? 'সাধারণ' : 'सामान्य'}>
          <SettingsRow
            icon={<Ionicons name="trash-outline" size={18} color="#EF4444" />}
            iconColor="#EF4444"
            label={t('clearCache')}
            onPress={handleClearCache}
            showChevron={false}
          />
          <SettingsRow
            icon={<Ionicons name="star-outline" size={18} color="#F59E0B" />}
            iconColor="#F59E0B"
            label={t('rateApp')}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          />
          <SettingsRow
            icon={<Ionicons name="information-circle-outline" size={18} color="#6B7280" />}
            iconColor="#6B7280"
            label={t('about')}
            value={`${t('version')} 1.0.0`}
            showChevron={false}
            isLast
          />
        </SettingsSection>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textTertiary, fontFamily: 'Inter_400Regular' }]}>
            ArtLand v1.0.0
          </Text>
          <Text style={[styles.footerSubText, { color: colors.textTertiary, fontFamily: 'Inter_400Regular' }]}>
            {t('appDescription')}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },
  appHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  appIconGradient: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appIconLetter: {
    fontSize: 22,
    fontFamily: 'Poppins_700Bold',
    color: '#fff',
  },
  appHeaderText: {
    flex: 1,
  },
  appHeaderName: {
    fontSize: 20,
    fontFamily: 'Poppins_700Bold',
  },
  appHeaderVersion: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: -2,
  },
  title: { fontSize: 28, fontFamily: 'Poppins_700Bold', marginBottom: 24 },
  premiumActive: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 20,
  },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 12, fontFamily: 'Inter_600SemiBold', letterSpacing: 1, marginBottom: 8, marginLeft: 4 },
  sectionContent: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  rowIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  rowContent: { flex: 1 },
  rowLabel: { fontSize: 15 },
  rowValue: { fontSize: 13, marginTop: 2 },
  optionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 },
  optionRowInner: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  optionText: { fontSize: 15 },
  fontsList: { paddingHorizontal: 12 },
  fontRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    minHeight: 60,
  },
  fontInfo: {
    flex: 1,
    marginRight: 12,
  },
  fontNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  fontName: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  fontSample: {
    fontSize: 16,
    marginTop: 2,
  },
  fontActions: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 60,
  },
  builtInBadge: {
    backgroundColor: '#22C55E',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  builtInText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    color: '#fff',
  },
  langBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  langBadgeText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
  },
  librarySection: { paddingHorizontal: 16, paddingBottom: 12 },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginVertical: 8,
  },
  uploadBtnText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  libraryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  libraryItemInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  libraryItemName: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    flex: 1,
  },
  emptyLibrary: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    paddingVertical: 16,
  },
  bgGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  bgGridItem: {
    width: 72,
    height: 72,
    borderRadius: 10,
    overflow: 'hidden',
  },
  bgGridImage: {
    width: '100%',
    height: '100%',
  },
  bgDeleteBtn: {
    position: 'absolute',
    top: 2,
    right: 2,
  },
  footer: { alignItems: 'center', paddingVertical: 24 },
  footerText: { fontSize: 14 },
  footerSubText: { fontSize: 12, textAlign: 'center', paddingHorizontal: 20, marginTop: 4 },
});
