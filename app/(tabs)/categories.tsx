import React, { useState, useMemo } from 'react';
import {
  StyleSheet, Text, View, ScrollView, Pressable, TextInput, Platform,
  Dimensions,
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/lib/theme';
import { useLanguage } from '@/lib/i18n';
import { categories, getQuotesByCategory } from '@/lib/quotes-data';

const { width } = Dimensions.get('window');

export default function CategoriesScreen() {
  const { colors, isDark } = useTheme();
  const { t, language } = useLanguage();
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState('');

  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const webBottomInset = Platform.OS === 'web' ? 34 : 0;

  const filteredCategories = useMemo(() => {
    if (!searchQuery) return categories;
    const q = searchQuery.toLowerCase();
    return categories.filter(cat => {
      const name = t(cat.id as any).toLowerCase();
      return name.includes(q) || cat.id.includes(q);
    });
  }, [searchQuery, language]);

  const totalQuotes = useMemo(() => {
    return filteredCategories.reduce((sum, cat) => sum + getQuotesByCategory(cat.id).length, 0);
  }, [filteredCategories]);

  const cardWidth = (width - 54) / 2;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + webTopInset + 16,
            paddingBottom: insets.bottom + webBottomInset + 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        {/* Header with Title and Subtitle */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>{t('categories')}</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {categories.length} {t('categories').toLowerCase()}
          </Text>
        </View>

        {/* Search Bar */}
        <View
          style={[
            styles.searchContainer,
            {
              backgroundColor: isDark
                ? 'rgba(255, 255, 255, 0.08)'
                : 'rgba(0, 0, 0, 0.05)',
              borderColor: colors.border,
            },
          ]}
        >
          <Feather name="search" size={18} color={colors.textTertiary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text, fontFamily: 'Inter_400Regular' }]}
            placeholder={t('search')}
            placeholderTextColor={colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <Pressable
              onPress={() => setSearchQuery('')}
              hitSlop={8}
            >
              <Ionicons name="close-circle-sharp" size={18} color={colors.textTertiary} />
            </Pressable>
          )}
        </View>

        {/* Categories Grid */}
        {filteredCategories.length > 0 ? (
          <>
            <View style={styles.resultInfo}>
              <Text style={[styles.resultText, { color: colors.textSecondary }]}>
                {totalQuotes} {t('quotes')} in {filteredCategories.length} {t('categories').toLowerCase()}
              </Text>
            </View>
            <View style={styles.grid}>
              {filteredCategories.map((cat, index) => {
                const count = getQuotesByCategory(cat.id).length;
                const isEven = index % 2 === 0;
                return (
                  <Pressable
                    key={cat.id}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      router.push({ pathname: '/category/[id]', params: { id: cat.id } });
                    }}
                    style={({ pressed }) => [
                      {
                        opacity: pressed ? 0.9 : 1,
                        transform: [{ scale: pressed ? 0.97 : 1 }],
                      },
                    ]}
                  >
                    <LinearGradient
                      colors={cat.gradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={[
                        styles.categoryCard,
                        {
                          width: cardWidth,
                          height: 140,
                          marginBottom: 14,
                          marginTop: isEven ? 0 : 20,
                          shadowColor: colors.text,
                          shadowOffset: { width: 0, height: 4 },
                          shadowOpacity: 0.1,
                          shadowRadius: 12,
                          elevation: 5,
                        },
                      ]}
                    >
                      <View style={styles.cardContent}>
                        <View
                          style={[
                            styles.iconCircle,
                            {
                              backgroundColor: 'rgba(255, 255, 255, 0.2)',
                            },
                          ]}
                        >
                          <Ionicons
                            name={cat.icon as any}
                            size={28}
                            color="#fff"
                          />
                        </View>
                        <Text
                          style={styles.categoryName}
                          numberOfLines={1}
                          ellipsizeMode="tail"
                        >
                          {t(cat.id as any)}
                        </Text>
                        <Text style={styles.categoryCount}>
                          {count} {t('quotes')}
                        </Text>
                      </View>
                    </LinearGradient>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : (
          /* Empty State */
          <View style={styles.emptyState}>
            <Feather name="search" size={56} color={colors.textTertiary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {t('noResults')}
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>
              Try a different search
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontFamily: 'Poppins_700Bold',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 24,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 0,
  },
  resultInfo: {
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  resultText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  categoryCard: {
    borderRadius: 20,
    padding: 16,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  cardContent: {
    gap: 8,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryName: {
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
    color: '#fff',
    lineHeight: 20,
  },
  categoryCount: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
    gap: 16,
  },
  emptyText: {
    fontSize: 18,
    fontFamily: 'Poppins_600SemiBold',
  },
  emptySubtext: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
});
