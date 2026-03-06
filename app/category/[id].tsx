import React, { useMemo, useState } from 'react';
import {
  StyleSheet, Text, View, FlatList, Pressable, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import { useTheme } from '@/lib/theme';
import { useLanguage, Language } from '@/lib/i18n';
import { useFavorites } from '@/lib/favorites';
import { categories, getQuotesByCategory, Quote } from '@/lib/quotes-data';

function QuoteItem({ quote, language, colors, onUse, isFav, onToggleFav, onCopy, copied }: {
  quote: Quote; language: Language; colors: any; onUse: () => void;
  isFav: boolean; onToggleFav: () => void; onCopy: () => void; copied: boolean;
}) {
  return (
    <View style={[styles.quoteItem, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
      <Text style={[styles.quoteText, { color: colors.text, fontFamily: 'Poppins_400Regular' }]}>
        {quote[language]}
      </Text>
      <View style={styles.quoteActions}>
        <View style={styles.actionLeft}>
          <Pressable
            onPress={onCopy}
            hitSlop={8}
            style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.6 : 1 }]}
          >
            <Ionicons name={copied ? 'checkmark-circle' : 'copy-outline'} size={20} color={copied ? '#10B981' : colors.textSecondary} />
          </Pressable>
          <Pressable
            onPress={onToggleFav}
            hitSlop={8}
            style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.6 : 1 }]}
          >
            <Ionicons name={isFav ? 'heart' : 'heart-outline'} size={20} color={isFav ? '#EF4444' : colors.textSecondary} />
          </Pressable>
        </View>
        <Pressable
          onPress={onUse}
          style={({ pressed }) => [
            styles.useBtn,
            { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Ionicons name="brush" size={16} color="#fff" />
          <Text style={styles.useBtnText}>{language === 'en' ? 'Use' : language === 'bn' ? 'ব্যবহার' : 'उपयोग'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function CategoryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, isDark } = useTheme();
  const { t, language } = useLanguage();
  const insets = useSafeAreaInsets();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const category = categories.find(c => c.id === id);
  const categoryQuotes = useMemo(() => getQuotesByCategory(id || ''), [id]);

  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const handleUseQuote = (quote: Quote) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: '/editor', params: { quoteId: quote.id.toString() } });
  };

  const handleCopy = async (quote: Quote) => {
    await Clipboard.setStringAsync(quote[language]);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopiedId(quote.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleToggleFav = (quote: Quote) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleFavorite(quote.id);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={category?.gradient || ['#0891B2', '#22D3EE']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + webTopInset + 8 }]}
      >
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [styles.backBtn, { opacity: pressed ? 0.7 : 1 }]}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </Pressable>
        <View style={styles.headerContent}>
          <View style={styles.headerIcon}>
            <Ionicons name={(category?.icon || 'bookmark') as any} size={32} color="#fff" />
          </View>
          <Text style={styles.headerTitle}>{t((category?.id || 'love') as any)}</Text>
          <Text style={styles.headerCount}>{categoryQuotes.length} {t('quotes')}</Text>
        </View>
      </LinearGradient>

      <FlatList
        data={categoryQuotes}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <QuoteItem
            quote={item}
            language={language}
            colors={colors}
            onUse={() => handleUseQuote(item)}
            isFav={isFavorite(item.id)}
            onToggleFav={() => handleToggleFav(item)}
            onCopy={() => handleCopy(item)}
            copied={copiedId === item.id}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        scrollEnabled={categoryQuotes.length > 0}
      />

      {copiedId !== null && (
        <View style={styles.toast}>
          <Ionicons name="checkmark-circle" size={18} color="#10B981" />
          <Text style={styles.toastText}>{t('copied')}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 24 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  headerContent: { alignItems: 'center', gap: 8 },
  headerIcon: {
    width: 64, height: 64, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { fontSize: 26, fontFamily: 'Poppins_700Bold', color: '#fff' },
  headerCount: { fontSize: 14, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.8)' },
  listContent: { padding: 20, paddingBottom: 40, gap: 12 },
  quoteItem: { borderRadius: 16, padding: 16, borderWidth: 1 },
  quoteText: { fontSize: 15, lineHeight: 24, marginBottom: 12 },
  quoteActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  actionLeft: { flexDirection: 'row', gap: 8 },
  iconBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  useBtn: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 10, gap: 6,
  },
  useBtnText: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#fff' },
  toast: {
    position: 'absolute', bottom: 40, alignSelf: 'center',
    backgroundColor: '#1E293B', paddingHorizontal: 20, paddingVertical: 12,
    borderRadius: 30, flexDirection: 'row', alignItems: 'center', gap: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8,
  },
  toastText: { fontSize: 14, color: '#fff', fontFamily: 'Inter_600SemiBold' },
});
