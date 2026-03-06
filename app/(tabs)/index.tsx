import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  StyleSheet, Text, View, ScrollView, Pressable, FlatList,
  Dimensions, Platform, TextInput,
} from 'react-native';
import { Ionicons, Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming, withSpring,
  withDelay, withRepeat, withSequence, Easing, interpolate,
  FadeIn, FadeInDown, FadeInRight, FadeInUp,
} from 'react-native-reanimated';
import { useTheme } from '@/lib/theme';
import { useLanguage, Language } from '@/lib/i18n';
import { useFavorites } from '@/lib/favorites';
import { useToast } from '@/lib/toast';
import { Quote, categories, quotes, getFeaturedQuotes, getTrendingQuotes, searchQuotes } from '@/lib/quotes-data';
import { BannerAd, NativeAdCard } from '@/lib/ad-components';

const { width } = Dimensions.get('window');
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);

function getDailyQuote(): Quote {
  const today = new Date();
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000
  );
  const index = dayOfYear % quotes.length;
  return quotes[index];
}

function AnimatedFeaturedCard({ quote, language, colors, onPress, isFav, onToggleFav, onCopy, index }: {
  quote: Quote; language: Language; colors: any; onPress: () => void;
  isFav: boolean; onToggleFav: () => void; onCopy: () => void; index: number;
}) {
  const category = categories.find(c => c.id === quote.category);
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => { scale.value = withSpring(0.95, { damping: 15, stiffness: 300 }); }}
      onPressOut={() => { scale.value = withSpring(1, { damping: 12, stiffness: 200 }); }}
      entering={Platform.OS !== 'web' ? FadeInRight.delay(index * 100).springify() : undefined}
    >
      <Animated.View style={animStyle}>
        <LinearGradient
          colors={category?.gradient || ['#0891B2', '#22D3EE']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.featuredCard}
        >
          <View style={styles.featuredDecorWrap}>
            <Ionicons name="chatbubble-ellipses-outline" size={50} color="rgba(255,255,255,0.08)" />
          </View>
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <Text style={styles.featuredText} numberOfLines={4}>{quote[language]}</Text>
          </View>
          <View style={styles.featuredFooter}>
            <View style={styles.featuredCategoryBadge}>
              <Ionicons name={(category?.icon || 'sparkles') as any} size={11} color="rgba(255,255,255,0.9)" />
              <Text style={styles.featuredCategory}>
                {quote.category.charAt(0).toUpperCase() + quote.category.slice(1)}
              </Text>
            </View>
            <View style={styles.featuredActions}>
              <Pressable onPress={onCopy} hitSlop={8}>
                <Ionicons name="copy-outline" size={16} color="rgba(255,255,255,0.75)" />
              </Pressable>
              <Pressable onPress={onToggleFav} hitSlop={8}>
                <Ionicons name={isFav ? 'heart' : 'heart-outline'} size={16} color={isFav ? '#EF4444' : 'rgba(255,255,255,0.75)'} />
              </Pressable>
              <View style={styles.featuredArrow}>
                <Ionicons name="arrow-forward" size={14} color="#fff" />
              </View>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>
    </AnimatedPressable>
  );
}

function AnimatedQuoteCard({ quote, language, colors, onPress, isFav, onToggleFav, onCopy, index }: {
  quote: Quote; language: Language; colors: any; onPress: () => void;
  isFav: boolean; onToggleFav: () => void; onCopy: () => void; index: number;
}) {
  const category = categories.find(c => c.id === quote.category);
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => { scale.value = withSpring(0.97, { damping: 15, stiffness: 300 }); }}
      onPressOut={() => { scale.value = withSpring(1, { damping: 12, stiffness: 200 }); }}
      testID={`quote-card-${quote.id}`}
      entering={Platform.OS !== 'web' ? FadeInDown.delay(index * 80).springify() : undefined}
    >
      <Animated.View style={[
        animStyle,
        styles.quoteCard,
        {
          backgroundColor: colors.card,
          borderColor: colors.cardBorder,
          ...Platform.select({
            ios: { shadowColor: colors.shadowColor, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12 },
            android: { elevation: 4 },
          }),
        },
      ]}>
        <LinearGradient
          colors={category?.gradient || [colors.primary, colors.primary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.quoteAccent}
        />
        <View style={styles.quoteContent}>
          <Text style={[styles.quoteText, { color: colors.text, fontFamily: 'Poppins_400Regular' }]} numberOfLines={3}>
            {quote[language]}
          </Text>
          <View style={styles.quoteFooter}>
            <View style={[styles.categoryBadge, { backgroundColor: (category?.color || colors.primary) + '15' }]}>
              <Ionicons name={(category?.icon || 'sparkles') as any} size={12} color={category?.color || colors.primary} />
              <Text style={[styles.categoryBadgeText, { color: category?.color || colors.primary, fontFamily: 'Inter_600SemiBold' }]}>
                {quote.category.charAt(0).toUpperCase() + quote.category.slice(1)}
              </Text>
            </View>
            <View style={styles.quoteActionRow}>
              <Pressable onPress={onCopy} hitSlop={8} testID={`copy-${quote.id}`}>
                <Ionicons name="copy-outline" size={17} color={colors.textSecondary} />
              </Pressable>
              <Pressable onPress={onToggleFav} hitSlop={8} testID={`fav-${quote.id}`}>
                <Ionicons name={isFav ? 'heart' : 'heart-outline'} size={17} color={isFav ? '#EF4444' : colors.textSecondary} />
              </Pressable>
              <View style={[styles.quoteGoBtn, { backgroundColor: (category?.color || colors.primary) + '18' }]}>
                <Ionicons name="arrow-forward" size={16} color={category?.color || colors.primary} />
              </View>
            </View>
          </View>
        </View>
      </Animated.View>
    </AnimatedPressable>
  );
}

function AnimatedCategoryTile({ cat, index, colors, onPress, t }: {
  cat: any; index: number; colors: any; onPress: () => void; t: any;
}) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => { scale.value = withSpring(0.9, { damping: 12, stiffness: 300 }); }}
      onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 180 }); }}
      testID={`category-tile-${cat.id}`}
      entering={Platform.OS !== 'web' ? FadeInUp.delay(200 + index * 60).springify() : undefined}
    >
      <Animated.View style={animStyle}>
        <LinearGradient
          colors={cat.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.categoryTile}
        >
          <View style={styles.categoryTileIconWrap}>
            <Ionicons name={cat.icon as any} size={22} color="#fff" />
          </View>
          <Text style={styles.categoryTileText} numberOfLines={1}>
            {t(cat.id as any)}
          </Text>
          <View style={styles.categoryTileCount}>
            <Text style={styles.categoryTileCountText}>
              {quotes.filter(q => q.category === cat.id).length}
            </Text>
          </View>
        </LinearGradient>
      </Animated.View>
    </AnimatedPressable>
  );
}

function PulsingCreateButton({ colors, onPress }: { colors: any; onPress: () => void }) {
  const pulseScale = useSharedValue(1);
  const glowOpacity = useSharedValue(0.3);

  useEffect(() => {
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true
    );
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.6, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.2, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true
    );
  }, []);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
    transform: [{ scale: pulseScale.value * 1.35 }],
  }));

  return (
    <Pressable
      onPress={onPress}
      testID="quick-create-btn"
      hitSlop={8}
    >
      <View style={styles.createBtnWrap}>
        <Animated.View style={[styles.createBtnGlow, { backgroundColor: colors.primary }, glowStyle]} />
        <Animated.View style={pulseStyle}>
          <LinearGradient
            colors={[colors.primary, '#7C3AED']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.createBtn}
          >
            <Ionicons name="add" size={24} color="#fff" />
          </LinearGradient>
        </Animated.View>
      </View>
    </Pressable>
  );
}

function BreathingDailyCard({ dailyQuote, language, colors, isFav, onPress, onCopy, onToggleFav, t }: {
  dailyQuote: Quote; language: Language; colors: any; isFav: boolean;
  onPress: () => void; onCopy: () => void; onToggleFav: () => void; t: any;
}) {
  const breathe = useSharedValue(0);
  const pressScale = useSharedValue(1);
  const shimmerX = useSharedValue(-1);

  useEffect(() => {
    breathe.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true
    );
    shimmerX.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2500, easing: Easing.inOut(Easing.ease) }),
        withDelay(2000, withTiming(-1, { duration: 0 })),
      ),
      -1,
      false
    );
  }, []);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: pressScale.value },
      { translateY: interpolate(breathe.value, [0, 1], [0, -3]) },
    ],
  }));

  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: 0.06,
    transform: [{ translateX: interpolate(shimmerX.value, [-1, 1], [-width, width]) }],
  }));

  const cat = categories.find(c => c.id === dailyQuote.category);

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => { pressScale.value = withSpring(0.97, { damping: 15, stiffness: 300 }); }}
      onPressOut={() => { pressScale.value = withSpring(1, { damping: 12, stiffness: 200 }); }}
      testID="daily-quote-card"
      entering={Platform.OS !== 'web' ? FadeInDown.delay(200).springify().damping(14) : undefined}
    >
      <Animated.View style={[cardStyle, { marginBottom: 28 }]}>
        <LinearGradient
          colors={['#FBBF24', '#F59E0B', '#EF4444', '#8B5CF6', '#22D3EE']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.dailyCardGradientBorder}
        >
        <LinearGradient
          colors={['#0F172A', '#1E293B', '#0F172A']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.dailyQuoteCard}
        >
          <Animated.View style={[styles.shimmerBar, shimmerStyle]}>
            <LinearGradient
              colors={['transparent', 'rgba(255,255,255,1)', 'transparent']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{ width: 120, height: '100%' }}
            />
          </Animated.View>

          <View style={styles.dailyDecorPattern}>
            <Ionicons name="chatbubble-ellipses" size={90} color="rgba(255,255,255,0.03)" />
          </View>
          <View style={styles.dailyDecorPattern2}>
            <MaterialCommunityIcons name="format-quote-close" size={60} color="rgba(255,255,255,0.025)" />
          </View>

          <View style={styles.dailyQuoteHeader}>
            <View style={styles.dailyBadge}>
              <Ionicons name="sparkles" size={13} color="#FBBF24" />
              <Text style={styles.dailyBadgeText}>{t('dailyQuote')}</Text>
            </View>
            <View style={styles.dailyActions}>
              <Pressable onPress={onCopy} hitSlop={12} testID="daily-copy" style={styles.dailyActionBtn}>
                <Ionicons name="copy-outline" size={18} color="rgba(255,255,255,0.6)" />
              </Pressable>
              <Pressable onPress={onToggleFav} hitSlop={12} testID="daily-fav" style={styles.dailyActionBtn}>
                <Ionicons
                  name={isFav ? 'heart' : 'heart-outline'}
                  size={18}
                  color={isFav ? '#EF4444' : 'rgba(255,255,255,0.6)'}
                />
              </Pressable>
            </View>
          </View>

          <View style={styles.dailyQuoteDivider}>
            <LinearGradient
              colors={['#FBBF24', '#F59E0B', '#EF4444']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.dailyDividerLine}
            />
          </View>

          <Text style={styles.dailyQuoteText} numberOfLines={4}>
            {dailyQuote[language]}
          </Text>

          <View style={styles.dailyQuoteFooter}>
            <View style={styles.dailyMetaRow}>
              <Ionicons name={(cat?.icon || 'sparkles') as any} size={13} color="rgba(255,255,255,0.35)" />
              <Text style={styles.dailyCategoryText}>
                {dailyQuote.category.charAt(0).toUpperCase() + dailyQuote.category.slice(1)}
              </Text>
            </View>
            <Pressable onPress={onPress} style={styles.dailyUseBtn}>
              <Ionicons name="brush-outline" size={13} color="#22D3EE" />
              <Text style={styles.dailyUseBtnText}>{t('useQuote')}</Text>
              <Ionicons name="chevron-forward" size={13} color="#22D3EE" />
            </Pressable>
          </View>
        </LinearGradient>
        </LinearGradient>
      </Animated.View>
    </AnimatedPressable>
  );
}

function QuickActionsRow({ colors, isDark }: { colors: any; isDark: boolean }) {
  const quickActions = [
    { label: 'Create Poster', icon: 'brush-outline' as const, gradient: ['#8B5CF6', '#A855F7'] as const, route: '/editor' },
    { label: 'CV Maker', icon: 'document-text-outline' as const, gradient: ['#0D9488', '#14B8A6'] as const, route: '/cv-maker' },
    { label: 'QR Code', icon: 'qr-code-outline' as const, gradient: ['#EC4899', '#F43F5E'] as const, route: '/qr-generator' },
  ];

  return (
    <Animated.View
      entering={Platform.OS !== 'web' ? FadeInDown.delay(160).springify() : undefined}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.quickActionsContainer}
      >
        {quickActions.map((action, idx) => (
          <Pressable
            key={action.label}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push(action.route as any);
            }}
          >
            <LinearGradient
              colors={action.gradient as unknown as string[]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.quickActionPill}
            >
              <View style={styles.quickActionIconWrap}>
                <Ionicons name={action.icon} size={16} color="#fff" />
              </View>
              <Text style={styles.quickActionText}>{action.label}</Text>
            </LinearGradient>
          </Pressable>
        ))}
      </ScrollView>
    </Animated.View>
  );
}

function AnimatedSectionHeader({ icon, iconColor, title, colors, rightElement, delay }: {
  icon?: string; iconColor?: string; title: string; colors: any;
  rightElement?: React.ReactNode; delay?: number;
}) {
  return (
    <Animated.View
      style={styles.sectionHeader}
      entering={Platform.OS !== 'web' ? FadeInDown.delay(delay || 0).springify() : undefined}
    >
      <View style={styles.sectionTitleRow}>
        {icon && (
          <View style={[styles.sectionIconWrap, { backgroundColor: (iconColor || colors.primary) + '18' }]}>
            <Ionicons name={icon as any} size={16} color={iconColor || colors.primary} />
          </View>
        )}
        <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Poppins_600SemiBold' }]}>
          {title}
        </Text>
      </View>
      <View style={styles.sectionTitleAccent}>
        <LinearGradient
          colors={[iconColor || colors.primary, (iconColor || colors.primary) + '40', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.sectionAccentLine}
        />
      </View>
      {rightElement}
    </Animated.View>
  );
}

function AnimatedFavCard({ item, language, onPress, onCopy, onToggleFav, index }: {
  item: Quote; language: Language; onPress: () => void;
  onCopy: () => void; onToggleFav: () => void; index: number;
}) {
  const cat = categories.find(c => c.id === item.category);
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => { scale.value = withSpring(0.93, { damping: 14, stiffness: 280 }); }}
      onPressOut={() => { scale.value = withSpring(1, { damping: 12, stiffness: 200 }); }}
      entering={Platform.OS !== 'web' ? FadeInRight.delay(index * 80).springify() : undefined}
    >
      <Animated.View style={animStyle}>
        <LinearGradient
          colors={cat?.gradient || ['#0891B2', '#22D3EE']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.favCard}
        >
          <MaterialCommunityIcons
            name="format-quote-open"
            size={22}
            color="rgba(255,255,255,0.12)"
            style={styles.favQuoteDecor}
          />
          <Text style={styles.favCardText} numberOfLines={3}>{item[language]}</Text>
          <View style={styles.favCardFooter}>
            <Text style={styles.favCatLabel}>{item.category}</Text>
            <View style={styles.favCardActions}>
              <Pressable onPress={onCopy} hitSlop={6}>
                <Ionicons name="copy-outline" size={14} color="rgba(255,255,255,0.7)" />
              </Pressable>
              <Pressable onPress={onToggleFav} hitSlop={6}>
                <Ionicons name="heart" size={14} color="#EF4444" />
              </Pressable>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>
    </AnimatedPressable>
  );
}

function AnimatedChip({ item, onPress, t, index }: { item: any; onPress: () => void; t: any; index: number }) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => { scale.value = withSpring(0.9, { damping: 14, stiffness: 300 }); }}
      onPressOut={() => { scale.value = withSpring(1, { damping: 12, stiffness: 200 }); }}
      entering={Platform.OS !== 'web' ? FadeIn.delay(100 + index * 40) : undefined}
    >
      <Animated.View style={animStyle}>
        <LinearGradient
          colors={item.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.categoryChip}
        >
          <Ionicons name={item.icon as any} size={14} color="#fff" />
          <Text style={styles.categoryChipText}>{t(item.id as any)}</Text>
        </LinearGradient>
      </Animated.View>
    </AnimatedPressable>
  );
}

export default function HomeScreen() {
  const { colors, isDark } = useTheme();
  const { t, language } = useLanguage();
  const insets = useSafeAreaInsets();
  const { isFavorite, toggleFavorite, favorites } = useFavorites();
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [featured, setFeatured] = useState<Quote[]>([]);
  const [trending, setTrending] = useState<Quote[]>([]);
  const [searchResults, setSearchResults] = useState<Quote[]>([]);

  const dailyQuote = useMemo(() => getDailyQuote(), []);

  const favoriteQuotes = useMemo(() => {
    return quotes.filter(q => favorites.includes(q.id));
  }, [favorites]);

  useEffect(() => {
    setFeatured(getFeaturedQuotes());
    setTrending(getTrendingQuotes());
  }, []);

  useEffect(() => {
    if (searchQuery.length > 1) {
      setSearchResults(searchQuotes(searchQuery, language));
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, language]);

  const navigateToEditor = useCallback((quote: Quote) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: '/editor', params: { quoteId: quote.id.toString() } });
  }, []);

  const handleCopy = useCallback(async (quote: Quote) => {
    await Clipboard.setStringAsync(quote[language]);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    showToast(
      language === 'en' ? 'Copied to clipboard!' : language === 'bn' ? 'কপি হয়েছে!' : 'कॉपी हो गया!',
      'success'
    );
  }, [language, showToast]);

  const handleToggleFav = useCallback((quote: Quote) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const wasFav = isFavorite(quote.id);
    toggleFavorite(quote.id);
    if (wasFav) {
      showToast(
        language === 'en' ? 'Removed from favorites' : language === 'bn' ? 'প্রিয় থেকে সরানো হয়েছে' : 'पसंदीदा से हटाया गया',
        'info'
      );
    } else {
      showToast(
        language === 'en' ? 'Added to favorites' : language === 'bn' ? 'প্রিয়তে যোগ করা হয়েছে' : 'पसंदीदा में जोड़ा गया',
        'success'
      );
    }
  }, [language, showToast, isFavorite, toggleFavorite]);

  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const totalQuotesCount = quotes.length;
  const totalCatsCount = categories.length;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]} testID="home-screen">
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + webTopInset + 12, paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header with gradient background */}
        <LinearGradient
          colors={isDark ? ['rgba(34,211,238,0.06)', 'rgba(139,92,246,0.04)', 'transparent'] : ['rgba(8,145,178,0.06)', 'rgba(139,92,246,0.04)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradientBg}
        >
          <Animated.View
            style={styles.header}
            testID="home-header"
            entering={Platform.OS !== 'web' ? FadeInDown.delay(50).springify() : undefined}
          >
            <View style={{ flex: 1 }}>
              <View style={styles.headerTopRow}>
                <Text style={[styles.greeting, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
                  {t('appName')}
                </Text>
                <LinearGradient
                  colors={[colors.primary, '#7C3AED']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.headerAvatar}
                >
                  <Text style={styles.headerAvatarText}>AL</Text>
                </LinearGradient>
              </View>
              <Text style={[styles.headerTitle, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>
                {t('startCreating')}
              </Text>
              <View style={styles.headerStats}>
                <View style={styles.headerStatItem}>
                  <Text style={[styles.headerStatNum, { color: colors.primary, fontFamily: 'Poppins_700Bold' }]}>
                    {totalQuotesCount}
                  </Text>
                  <Text style={[styles.headerStatLabel, { color: colors.textTertiary, fontFamily: 'Inter_400Regular' }]}>
                    Quotes
                  </Text>
                </View>
                <View style={[styles.headerStatDot, { backgroundColor: colors.border }]} />
                <View style={styles.headerStatItem}>
                  <Text style={[styles.headerStatNum, { color: '#F59E0B', fontFamily: 'Poppins_700Bold' }]}>
                    {totalCatsCount}
                  </Text>
                  <Text style={[styles.headerStatLabel, { color: colors.textTertiary, fontFamily: 'Inter_400Regular' }]}>
                    Categories
                  </Text>
                </View>
              </View>
            </View>
            <PulsingCreateButton colors={colors} onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push({ pathname: '/editor', params: {} });
            }} />
          </Animated.View>
        </LinearGradient>

        <BannerAd placement="banner_home" />

        {/* Search Bar */}
        <Animated.View
          style={[
            styles.searchContainer,
            {
              backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.8)',
              borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)',
              ...Platform.select({
                ios: { shadowColor: isDark ? '#000' : 'rgba(0,0,0,0.08)', shadowOffset: { width: 0, height: 4 }, shadowOpacity: isDark ? 0.3 : 0.15, shadowRadius: 12 },
                android: { elevation: 3 },
              }),
            },
          ]}
          testID="search-bar"
          entering={Platform.OS !== 'web' ? FadeInDown.delay(120).springify() : undefined}
        >
          <View style={[styles.searchIconWrap, { backgroundColor: colors.primary + '15' }]}>
            <Feather name="search" size={16} color={colors.primary} />
          </View>
          <TextInput
            style={[styles.searchInput, { color: colors.text, fontFamily: 'Inter_400Regular' }]}
            placeholder={t('search')}
            placeholderTextColor={colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            testID="search-input"
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')} testID="search-clear">
              <Ionicons name="close-circle" size={18} color={colors.textTertiary} />
            </Pressable>
          )}
        </Animated.View>

        {/* Quick Actions Row */}
        <QuickActionsRow colors={colors} isDark={isDark} />

        {/* Category Chips */}
        <FlatList
          horizontal
          data={categories}
          keyExtractor={(item) => 'chip-' + item.id}
          testID="category-chips"
          renderItem={({ item, index }) => (
            <AnimatedChip
              item={item}
              index={index}
              t={t}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push({ pathname: '/category/[id]', params: { id: item.id } });
              }}
            />
          )}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsContainer}
          scrollEnabled={categories.length > 0}
        />

        {searchQuery.length > 1 ? (
          <View style={styles.section}>
            <AnimatedSectionHeader
              icon="search-outline"
              iconColor={colors.primary}
              title={`${t('searchResults')} (${searchResults.length})`}
              colors={colors}
            />
            {searchResults.length === 0 ? (
              <View style={styles.emptyState}>
                <Feather name="search" size={40} color={colors.textTertiary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
                  {t('noResults')}
                </Text>
              </View>
            ) : (
              searchResults.map((quote, idx) => (
                <AnimatedQuoteCard
                  key={quote.id}
                  quote={quote}
                  language={language}
                  colors={colors}
                  onPress={() => navigateToEditor(quote)}
                  isFav={isFavorite(quote.id)}
                  onToggleFav={() => handleToggleFav(quote)}
                  onCopy={() => handleCopy(quote)}
                  index={idx}
                />
              ))
            )}
          </View>
        ) : (
          <>
            {/* Hero Daily Quote Card */}
            <BreathingDailyCard
              dailyQuote={dailyQuote}
              language={language}
              colors={colors}
              isFav={isFavorite(dailyQuote.id)}
              onPress={() => navigateToEditor(dailyQuote)}
              onCopy={() => handleCopy(dailyQuote)}
              onToggleFav={() => handleToggleFav(dailyQuote)}
              t={t}
            />

            {/* Favorites Section */}
            {favoriteQuotes.length > 0 && (
              <View style={styles.section} testID="favorites-section">
                <AnimatedSectionHeader
                  icon="heart"
                  iconColor="#EF4444"
                  title={`${t('favorites')} (${favoriteQuotes.length})`}
                  colors={colors}
                  delay={300}
                />
                <FlatList
                  horizontal
                  data={favoriteQuotes.slice(0, 10)}
                  keyExtractor={(item) => 'fav-' + item.id.toString()}
                  renderItem={({ item, index }) => (
                    <AnimatedFavCard
                      item={item}
                      language={language}
                      onPress={() => navigateToEditor(item)}
                      onCopy={() => handleCopy(item)}
                      onToggleFav={() => handleToggleFav(item)}
                      index={index}
                    />
                  )}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 12 }}
                  scrollEnabled={favoriteQuotes.length > 0}
                />
              </View>
            )}

            {/* Featured Quotes Carousel */}
            <View style={styles.section} testID="featured-section">
              <AnimatedSectionHeader
                icon="flame-outline"
                iconColor="#F97316"
                title={t('featured')}
                colors={colors}
                delay={400}
              />
              <FlatList
                horizontal
                data={featured}
                keyExtractor={(item) => 'feat-' + item.id.toString()}
                renderItem={({ item, index }) => (
                  <AnimatedFeaturedCard
                    quote={item}
                    language={language}
                    colors={colors}
                    onPress={() => navigateToEditor(item)}
                    isFav={isFavorite(item.id)}
                    onToggleFav={() => handleToggleFav(item)}
                    onCopy={() => handleCopy(item)}
                    index={index}
                  />
                )}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.featuredList}
                scrollEnabled={featured.length > 0}
              />
            </View>

            <NativeAdCard placement="native_feed" />

            {/* Categories Grid */}
            <View style={styles.section} testID="categories-section">
              <AnimatedSectionHeader
                icon="grid-outline"
                iconColor="#8B5CF6"
                title={t('allCategories')}
                colors={colors}
                delay={500}
                rightElement={
                  <Pressable onPress={() => router.push('/(tabs)/categories')} testID="view-all-categories">
                    <View style={[styles.viewAllBtn, { backgroundColor: colors.primary + '12' }]}>
                      <Text style={[styles.viewAllText, { color: colors.primary, fontFamily: 'Inter_600SemiBold' }]}>
                        {t('viewAll')}
                      </Text>
                      <Ionicons name="chevron-forward" size={14} color={colors.primary} />
                    </View>
                  </Pressable>
                }
              />
              <View style={styles.categoriesGrid}>
                {categories.slice(0, 9).map((cat, idx) => (
                  <AnimatedCategoryTile
                    key={cat.id}
                    cat={cat}
                    index={idx}
                    colors={colors}
                    t={t}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      router.push({ pathname: '/category/[id]', params: { id: cat.id } });
                    }}
                  />
                ))}
              </View>
            </View>

            {/* Trending Section */}
            <View style={styles.section} testID="trending-section">
              <AnimatedSectionHeader
                icon="trending-up-outline"
                iconColor="#10B981"
                title={t('trending')}
                colors={colors}
                delay={600}
              />
              {trending.map((quote, idx) => (
                <AnimatedQuoteCard
                  key={quote.id}
                  quote={quote}
                  language={language}
                  colors={colors}
                  onPress={() => navigateToEditor(quote)}
                  isFav={isFavorite(quote.id)}
                  onToggleFav={() => handleToggleFav(quote)}
                  onCopy={() => handleCopy(quote)}
                  index={idx}
                />
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },

  headerGradientBg: {
    borderRadius: 24,
    padding: 16,
    marginBottom: 22,
    marginHorizontal: -4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  headerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerAvatarText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: '#fff',
    letterSpacing: 0.5,
  },
  greeting: { fontSize: 13, marginBottom: 2, letterSpacing: 0.5, textTransform: 'uppercase' as const },
  headerTitle: { fontSize: 30, lineHeight: 38 },
  headerStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
  },
  headerStatItem: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  headerStatNum: { fontSize: 16 },
  headerStatLabel: { fontSize: 11 },
  headerStatDot: { width: 3, height: 3, borderRadius: 1.5 },

  createBtnWrap: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  createBtnGlow: {
    position: 'absolute',
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  createBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 18,
    gap: 10,
  },
  searchIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInput: { flex: 1, fontSize: 15, paddingVertical: 0 },

  quickActionsContainer: {
    gap: 10,
    paddingBottom: 18,
  },
  quickActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 8,
  },
  quickActionIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionText: {
    fontSize: 13,
    color: '#fff',
    fontFamily: 'Inter_600SemiBold',
  },

  chipsContainer: { gap: 8, paddingBottom: 22 },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    gap: 6,
  },
  categoryChipText: {
    fontSize: 12,
    color: '#fff',
    fontFamily: 'Inter_600SemiBold',
  },

  section: { marginBottom: 34 },
  sectionHeader: {
    marginBottom: 18,
  },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  sectionIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: { fontSize: 20 },
  sectionTitleAccent: { height: 3, marginBottom: 10 },
  sectionAccentLine: { height: 3, width: 50, borderRadius: 2 },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    position: 'absolute' as const,
    right: 0,
    top: -28,
  },
  viewAllText: { fontSize: 13 },

  dailyCardGradientBorder: {
    borderRadius: 26,
    padding: 2,
  },
  dailyQuoteCard: {
    borderRadius: 24,
    padding: 24,
    gap: 16,
    overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 20 },
      android: { elevation: 10 },
    }),
  },
  shimmerBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  dailyDecorPattern: {
    position: 'absolute',
    right: -10,
    top: -10,
  },
  dailyDecorPattern2: {
    position: 'absolute',
    left: 20,
    bottom: 20,
  },
  dailyQuoteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dailyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(251,191,36,0.12)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.15)',
  },
  dailyBadgeText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: '#FBBF24',
  },
  dailyActions: { flexDirection: 'row', gap: 6 },
  dailyActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dailyQuoteDivider: { paddingVertical: 2 },
  dailyDividerLine: { height: 2, width: 48, borderRadius: 1 },
  dailyQuoteText: {
    fontSize: 18,
    fontFamily: 'Poppins_400Regular',
    color: '#E2E8F0',
    lineHeight: 30,
  },
  dailyQuoteFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  dailyMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dailyCategoryText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.35)',
    fontFamily: 'Inter_400Regular',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  dailyUseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(34,211,238,0.1)',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(34,211,238,0.15)',
  },
  dailyUseBtnText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: '#22D3EE',
  },

  featuredList: { gap: 14 },
  featuredCard: {
    width: width * 0.72,
    height: 200,
    borderRadius: 22,
    padding: 20,
    justifyContent: 'space-between',
    overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.2, shadowRadius: 14 },
      android: { elevation: 6 },
    }),
  },
  featuredDecorWrap: {
    position: 'absolute',
    right: 12,
    top: 12,
  },
  featuredText: {
    fontSize: 15,
    color: '#fff',
    fontFamily: 'Poppins_400Regular',
    lineHeight: 24,
  },
  featuredFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  featuredCategoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  featuredCategory: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.9)',
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  featuredActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  featuredArrow: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  favCard: {
    width: 170,
    height: 145,
    borderRadius: 20,
    padding: 16,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  favQuoteDecor: {
    position: 'absolute',
    right: 10,
    top: 8,
  },
  favCardText: {
    fontSize: 13,
    color: '#fff',
    fontFamily: 'Poppins_400Regular',
    lineHeight: 20,
  },
  favCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  favCatLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.55)',
    fontFamily: 'Inter_400Regular',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  favCardActions: {
    flexDirection: 'row',
    gap: 10,
  },

  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
  },
  categoryTile: {
    width: (width - 60) / 3,
    height: 110,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.15, shadowRadius: 8 },
      android: { elevation: 4 },
    }),
  },
  categoryTileIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryTileText: {
    fontSize: 11,
    color: '#fff',
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'capitalize' as const,
  },
  categoryTileCount: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  categoryTileCountText: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.8)',
    fontFamily: 'Inter_600SemiBold',
  },

  quoteCard: {
    flexDirection: 'row',
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  quoteAccent: { width: 4, borderRadius: 2 },
  quoteContent: { flex: 1, padding: 16, gap: 12 },
  quoteText: { fontSize: 14, lineHeight: 22 },
  quoteFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quoteActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  quoteGoBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  categoryBadgeText: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  emptyState: { alignItems: 'center', paddingVertical: 40, gap: 12 },
  emptyText: { fontSize: 15 },
});
