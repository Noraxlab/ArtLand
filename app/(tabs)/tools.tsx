import React, { useState, useMemo } from 'react';
import {
  StyleSheet, Text, View, Pressable, Platform, TextInput,
  ScrollView, Dimensions,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/lib/theme';
import { useLanguage, Language } from '@/lib/i18n';
import { toolsList, ToolItem } from '@/lib/tools-registry';

const { width: screenWidth } = Dimensions.get('window');
const COLUMN_COUNT = 3;
const GRID_PADDING = 20;
const GRID_GAP = 16;
const ITEM_WIDTH = (screenWidth - GRID_PADDING * 2 - GRID_GAP * (COLUMN_COUNT - 1)) / COLUMN_COUNT;
const CIRCLE_SIZE = 68;

function ToolCircle({ tool, language, colors, isDark }: { tool: ToolItem; language: Language; colors: any; isDark: boolean }) {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(tool.route as any);
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.toolItem,
        { width: ITEM_WIDTH },
        {
          opacity: pressed ? 0.7 : 1,
          transform: [{ scale: pressed ? 0.92 : 1 }],
        },
      ]}
    >
      <View style={styles.circleWrapper}>
        <LinearGradient
          colors={tool.gradient as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.toolCircle}
        >
          {tool.iconType === 'material' ? (
            <MaterialCommunityIcons name={tool.icon as any} size={28} color="#fff" />
          ) : (
            <Ionicons name={tool.icon as any} size={28} color="#fff" />
          )}
        </LinearGradient>
        {tool.isNew && (
          <View style={styles.newBadge}>
            <Text style={styles.newBadgeText}>NEW</Text>
          </View>
        )}
      </View>
      <Text style={[styles.toolName, { color: colors.text }]} numberOfLines={2}>
        {tool.name[language]}
      </Text>
      <Text style={[styles.toolDesc, { color: colors.textSecondary }]} numberOfLines={1}>
        {tool.description[language]}
      </Text>
    </Pressable>
  );
}

export default function ToolsScreen() {
  const { colors, isDark } = useTheme();
  const { language } = useLanguage();
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState('');

  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const filteredTools = useMemo(() => {
    if (!searchQuery.trim()) return toolsList;
    const query = searchQuery.toLowerCase();
    return toolsList.filter(tool =>
      tool.name[language].toLowerCase().includes(query) ||
      tool.description[language].toLowerCase().includes(query) ||
      tool.name.en.toLowerCase().includes(query)
    );
  }, [searchQuery, language]);

  const headerTitle = language === 'en'
    ? 'Creative Tools'
    : language === 'bn'
    ? 'ক্রিয়েটিভ টুলস'
    : 'क्रिएटिव टूल्स';
  const headerSubtitle = language === 'en'
    ? 'Everything you need to create'
    : language === 'bn'
    ? 'তৈরি করতে যা দরকার সব'
    : 'बनाने के लिए सब कुछ';
  const searchPlaceholder = language === 'en' ? 'Search tools...' : language === 'bn' ? 'টুল খুঁজুন...' : 'टूल खोजें...';
  const toolCountText = language === 'en'
    ? `${filteredTools.length} tools available`
    : language === 'bn'
    ? `${filteredTools.length}টি টুল পাওয়া যায়`
    : `${filteredTools.length} टूल उपलब्ध`;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scrollContent}
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={isDark ? ['#4C1D95', '#7C3AED', '#6D28D9'] : ['#7C3AED', '#A855F7', '#C084FC']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.headerGradient, { paddingTop: insets.top + webTopInset + 20 }]}
        >
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>{headerTitle}</Text>
            <Text style={styles.headerSubtitle}>{headerSubtitle}</Text>
          </View>
          <View style={styles.headerDecor}>
            <View style={[styles.decorCircle, styles.decorCircle1]} />
            <View style={[styles.decorCircle, styles.decorCircle2]} />
            <View style={[styles.decorCircle, styles.decorCircle3]} />
          </View>
        </LinearGradient>

        <View style={styles.searchWrapper}>
          <View style={[styles.searchContainer, {
            backgroundColor: isDark ? colors.card : '#fff',
            borderColor: isDark ? colors.cardBorder : '#E5E7EB',
            shadowColor: isDark ? 'transparent' : '#000',
          }]}>
            <Ionicons name="search" size={20} color={colors.textTertiary} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder={searchPlaceholder}
              placeholderTextColor={colors.textTertiary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={20} color={colors.textTertiary} />
              </Pressable>
            )}
          </View>
        </View>

        <View style={styles.toolCountRow}>
          <Text style={[styles.toolCountText, { color: colors.textSecondary }]}>{toolCountText}</Text>
        </View>

        <View style={styles.grid}>
          {filteredTools.map(tool => (
            <ToolCircle key={tool.id} tool={tool} language={language} colors={colors} isDark={isDark} />
          ))}
        </View>

        {filteredTools.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="search-outline" size={48} color={colors.textTertiary} />
            <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
              {language === 'en' ? 'No tools found' : language === 'bn' ? 'কোনো টুল পাওয়া যায়নি' : 'कोई टूल नहीं मिला'}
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
    flex: 1,
  },
  headerGradient: {
    paddingHorizontal: GRID_PADDING,
    paddingBottom: 32,
    overflow: 'hidden',
    position: 'relative',
  },
  headerContent: {
    position: 'relative',
    zIndex: 2,
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: 'Poppins_700Bold',
    color: '#fff',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  headerDecor: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  decorCircle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  decorCircle1: {
    width: 160,
    height: 160,
    top: -40,
    right: -30,
  },
  decorCircle2: {
    width: 100,
    height: 100,
    bottom: -20,
    left: '40%' as any,
  },
  decorCircle3: {
    width: 60,
    height: 60,
    top: 20,
    right: 80,
  },
  searchWrapper: {
    marginTop: -20,
    paddingHorizontal: GRID_PADDING,
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
  },
  toolCountRow: {
    paddingHorizontal: GRID_PADDING,
    marginBottom: 16,
  },
  toolCountText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: GRID_PADDING,
    gap: GRID_GAP,
  },
  toolItem: {
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  circleWrapper: {
    position: 'relative',
  },
  toolCircle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 6,
  },
  newBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#EF4444',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    zIndex: 10,
  },
  newBadgeText: {
    color: '#fff',
    fontSize: 8,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.5,
  },
  toolName: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'center',
    lineHeight: 16,
  },
  toolDesc: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 13,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
  },
});
