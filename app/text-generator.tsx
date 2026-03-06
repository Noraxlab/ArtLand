import React, { useState, useMemo, useCallback, useRef } from 'react';
import {
  StyleSheet, Text, View, Pressable, Platform, TextInput,
  ScrollView, FlatList, Dimensions,
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import { useTheme } from '@/lib/theme';
import { useLanguage } from '@/lib/i18n';
import { textStyles, textStyleCategories, TextStyle } from '@/lib/tools-data';
import { BannerAd, useInterstitialAd, InterstitialAdModal } from '@/lib/ad-components';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_GAP = 8;
const CARD_MARGIN_H = 12;
const CARD_WIDTH = (SCREEN_WIDTH - CARD_MARGIN_H * 2 - CARD_GAP) / 2;
const ITEM_HEIGHT = 88;

const INVISIBLE_STYLE_IDS = new Set([
  'font-regional',
  'font-neg-circled',
  'font-neg-squared',
  'font-parenthesized',
]);

function isVisibleTransform(original: string, transformed: string): boolean {
  if (!transformed || transformed.length === 0) return false;
  if (transformed === original) return false;
  const stripped = transformed.replace(/[\s\u200B\u200C\u200D\uFEFF\u00AD]/g, '');
  if (stripped.length === 0) return false;
  return true;
}

const categoryIcons: Record<string, { name: keyof typeof Ionicons.glyphMap }> = {
  all: { name: 'apps' },
  fancy: { name: 'sparkles' },
  bold: { name: 'text' },
  italic: { name: 'water' },
  script: { name: 'brush' },
  bubble: { name: 'ellipse-outline' },
  decorated: { name: 'flower' },
  hearts: { name: 'heart' },
  stars: { name: 'star' },
  emoji: { name: 'happy' },
  mixed: { name: 'shuffle' },
  arrows: { name: 'arrow-forward' },
  medieval: { name: 'shield' },
  currency: { name: 'cash' },
  dotted: { name: 'ellipsis-horizontal' },
  square: { name: 'square-outline' },
  circle: { name: 'radio-button-on' },
  fullwidth: { name: 'resize' },
  monospace: { name: 'code-slash' },
  strikethrough: { name: 'remove' },
  underline: { name: 'remove-outline' },
  inverted: { name: 'swap-vertical' },
  mirrored: { name: 'git-compare' },
};

function StyleItem({ style, inputText, onCopy, colors }: {
  style: TextStyle; inputText: string; onCopy: (text: string) => void; colors: any;
}) {
  const transformed = useMemo(() => style.transform(inputText || 'Preview'), [style, inputText]);

  return (
    <Pressable
      onPress={() => onCopy(transformed)}
      style={({ pressed }) => [
        itemStyles.container,
        {
          backgroundColor: colors.card,
          borderColor: colors.cardBorder,
          opacity: pressed ? 0.8 : 1,
          width: CARD_WIDTH,
        },
      ]}
    >
      <Pressable
        onPress={() => onCopy(transformed)}
        style={[itemStyles.copyIcon, { backgroundColor: colors.primary + '18' }]}
        hitSlop={8}
      >
        <Ionicons name="copy-outline" size={12} color={colors.primary} />
      </Pressable>
      <Text style={[itemStyles.preview, { color: colors.text }]} numberOfLines={2}>
        {transformed}
      </Text>
      <Text style={[itemStyles.name, { color: colors.textTertiary }]} numberOfLines={1}>
        {style.name}
      </Text>
    </Pressable>
  );
}

const itemStyles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginBottom: CARD_GAP,
    position: 'relative' as const,
  },
  copyIcon: {
    position: 'absolute' as const,
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    zIndex: 1,
  },
  preview: {
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 4,
    marginRight: 28,
  },
  name: {
    fontSize: 10,
    marginTop: 2,
  },
});

export default function TextGeneratorScreen() {
  const { colors, isDark } = useTheme();
  const { t, language } = useLanguage();
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const [inputText, setInputText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showToast, setShowToast] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyCount = useRef(0);
  const adHook = useInterstitialAd('interstitial_save');

  const filteredStyles = useMemo(() => {
    const testText = inputText || 'Test';
    const base = selectedCategory === 'all' ? textStyles : textStyles.filter(s => s.category === selectedCategory);
    return base.filter(s => {
      if (INVISIBLE_STYLE_IDS.has(s.id)) return false;
      const transformed = s.transform(testText);
      return isVisibleTransform(testText, transformed);
    });
  }, [selectedCategory, inputText]);

  const handleCopy = useCallback(async (text: string) => {
    await Clipboard.setStringAsync(text);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowToast(true);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setShowToast(false), 1500);
    copyCount.current += 1;
    if (copyCount.current % 5 === 0) {
      adHook.triggerAd();
    }
  }, [adHook]);

  const categoryLabels: Record<string, Record<string, string>> = {
    all: { en: 'All', bn: 'সব', hi: 'सभी' },
    fancy: { en: 'Fancy', bn: 'ফ্যান্সি', hi: 'फैंसी' },
    bold: { en: 'Bold', bn: 'বোল্ড', hi: 'बोल्ड' },
    italic: { en: 'Italic', bn: 'ইটালিক', hi: 'इटैलिक' },
    script: { en: 'Script', bn: 'স্ক্রিপ্ট', hi: 'स्क्रिप्ट' },
    bubble: { en: 'Bubble', bn: 'বাবল', hi: 'बबल' },
    decorated: { en: 'Decorated', bn: 'সাজানো', hi: 'सजाया' },
    hearts: { en: 'Hearts', bn: 'হার্ট', hi: 'दिल' },
    stars: { en: 'Stars', bn: 'তারা', hi: 'सितारे' },
    emoji: { en: 'Emoji', bn: 'ইমোজি', hi: 'इमोजी' },
    mixed: { en: 'Mixed', bn: 'মিশ্র', hi: 'मिश्रित' },
    arrows: { en: 'Arrows', bn: 'তীর', hi: 'तीर' },
    medieval: { en: 'Medieval', bn: 'মধ্যযুগ', hi: 'मध्यकालीन' },
    currency: { en: 'Currency', bn: 'মুদ্রা', hi: 'मुद्रा' },
    dotted: { en: 'Dotted', bn: 'ডটেড', hi: 'डॉटेड' },
    square: { en: 'Square', bn: 'বর্গ', hi: 'वर्ग' },
    circle: { en: 'Circle', bn: 'বৃত্ত', hi: 'वृत्त' },
    fullwidth: { en: 'Wide', bn: 'চওড়া', hi: 'चौड़ा' },
    monospace: { en: 'Mono', bn: 'মনো', hi: 'मोनो' },
    strikethrough: { en: 'Strike', bn: 'স্ট্রাইক', hi: 'स्ट्राइक' },
    underline: { en: 'Underline', bn: 'আন্ডারলাইন', hi: 'अंडरलाइन' },
    inverted: { en: 'Inverted', bn: 'উল্টানো', hi: 'उल्टा' },
    mirrored: { en: 'Mirror', bn: 'মিরর', hi: 'मिरर' },
  };

  const allCategories = ['all', ...textStyleCategories];

  const title = language === 'en' ? 'Stylish Text' : language === 'bn' ? 'স্টাইলিশ টেক্সট' : 'स्टाइलिश टेक्स्ट';
  const placeholder = language === 'en' ? 'Type something...' : language === 'bn' ? 'কিছু লিখুন...' : 'कुछ टाइप करें...';

  const renderItem = useCallback(({ item }: { item: TextStyle }) => (
    <StyleItem style={item} inputText={inputText} onCopy={handleCopy} colors={colors} />
  ), [inputText, handleCopy, colors]);

  const keyExtractor = useCallback((item: TextStyle) => item.id, []);

  const getItemLayout = useCallback((_: any, index: number) => ({
    length: ITEM_HEIGHT,
    offset: ITEM_HEIGHT * Math.floor(index / 2),
    index,
  }), []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        <View style={{ width: 36 }} />
      </View>

      <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <Feather name="type" size={16} color={colors.textTertiary} />
        <TextInput
          style={[styles.input, { color: colors.text }]}
          placeholder={placeholder}
          placeholderTextColor={colors.textTertiary}
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={200}
        />
        {inputText.length > 0 && (
          <Pressable onPress={() => setInputText('')}>
            <Ionicons name="close-circle" size={18} color={colors.textTertiary} />
          </Pressable>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.catScroll}
      >
        {allCategories.map(cat => {
          const isSelected = selectedCategory === cat;
          const iconInfo = categoryIcons[cat];
          return (
            <Pressable
              key={cat}
              onPress={() => {
                setSelectedCategory(cat);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={[
                styles.catBtn,
                {
                  backgroundColor: isSelected ? colors.primary : colors.card,
                  borderColor: isSelected ? colors.primary : colors.cardBorder,
                },
              ]}
            >
              {iconInfo && (
                <Ionicons
                  name={iconInfo.name}
                  size={13}
                  color={isSelected ? '#fff' : colors.textTertiary}
                  style={{ marginRight: 4 }}
                />
              )}
              <Text style={[styles.catBtnText, { color: isSelected ? '#fff' : colors.text }]}>
                {categoryLabels[cat]?.[language] || cat}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={[styles.countText, { color: colors.textTertiary }]}>
        {filteredStyles.length} {language === 'en' ? 'styles' : language === 'bn' ? 'স্টাইল' : 'स्टाइल'}
      </Text>

      <FlatList
        data={filteredStyles}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: CARD_MARGIN_H, paddingBottom: insets.bottom + 20 }}
        columnWrapperStyle={{ gap: CARD_GAP }}
        getItemLayout={getItemLayout}
        initialNumToRender={20}
        maxToRenderPerBatch={24}
        windowSize={10}
        removeClippedSubviews
      />

      {showToast && (
        <View style={[styles.toast, { backgroundColor: '#10B981' }]}>
          <Ionicons name="checkmark-circle" size={16} color="#fff" />
          <Text style={styles.toastText}>{t('copied')}</Text>
        </View>
      )}

      <InterstitialAdModal
        visible={adHook.showAd}
        onDismiss={adHook.dismissAd}
        placement="interstitial_save"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontFamily: 'Poppins_700Bold' },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    marginBottom: 8,
  },
  input: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular', maxHeight: 50 },
  catScroll: { paddingHorizontal: 12, gap: 6, paddingBottom: 8 },
  catBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 18,
    borderWidth: 1,
  },
  catBtnText: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },
  countText: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    paddingHorizontal: 16,
    marginBottom: 6,
  },
  toast: {
    position: 'absolute',
    bottom: 100,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
  },
  toastText: { color: '#fff', fontSize: 13, fontFamily: 'Inter_600SemiBold' },
});
