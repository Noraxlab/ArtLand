import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, Pressable, Platform, Dimensions, ScrollView } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '@/lib/theme';
import { useLanguage } from '@/lib/i18n';
import { useToast } from '@/lib/toast';
import { getRecentProjects, SavedProject } from '@/lib/project-recovery';
import { BannerAd } from '@/lib/ad-components';

const { width: screenWidth } = Dimensions.get('window');
const cardWidth = (screenWidth - 52) / 2;

interface ActionCardProps {
  icon: string;
  iconType: 'material' | 'ionicon';
  title: string;
  subtitle: string;
  gradient: string[];
  onPress: () => void;
}

function ActionCard({ icon, iconType, title, subtitle, gradient, onPress }: ActionCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          opacity: pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.95 : 1 }],
        },
      ]}
    >
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.actionCard, { width: cardWidth }]}
      >
        <View style={styles.iconCircle}>
          {iconType === 'material' ? (
            <MaterialCommunityIcons name={icon as any} size={32} color="#fff" />
          ) : (
            <Ionicons name={icon as any} size={32} color="#fff" />
          )}
        </View>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardSubtitle}>{subtitle}</Text>
      </LinearGradient>
    </Pressable>
  );
}

interface ToolCardProps {
  icon: string;
  iconType: 'material' | 'ionicon';
  title: string;
  subtitle: string;
  gradient: string[];
  onPress: () => void;
}

function ToolCard({ icon, iconType, title, subtitle, gradient, onPress }: ToolCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          opacity: pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.95 : 1 }],
        },
      ]}
    >
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.toolCard, { width: cardWidth }]}
      >
        <View style={styles.toolIconCircle}>
          {iconType === 'material' ? (
            <MaterialCommunityIcons name={icon as any} size={28} color="#fff" />
          ) : (
            <Ionicons name={icon as any} size={28} color="#fff" />
          )}
        </View>
        <Text style={styles.toolTitle}>{title}</Text>
        <Text style={styles.toolSubtitle}>{subtitle}</Text>
      </LinearGradient>
    </Pressable>
  );
}

export default function CreateScreen() {
  const { colors, isDark } = useTheme();
  const { t, language } = useLanguage();
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const [recentProjects, setRecentProjects] = useState<SavedProject[]>([]);

  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const webBottomInset = Platform.OS === 'web' ? 34 : 0;

  useFocusEffect(
    useCallback(() => {
      getRecentProjects().then(setRecentProjects);
    }, [])
  );

  const handleGallery = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 5],
      quality: 0.9,
    });
    if (!result.canceled && result.assets[0]) {
      router.push({
        pathname: '/editor',
        params: { backgroundImage: result.assets[0].uri },
      });
    }
  };

  const handleBlank = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: '/editor', params: {} });
  };

  const handleMagic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push({ pathname: '/editor', params: { magic: 'true' } });
  };

  const handleChooseQuote = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/(tabs)/categories');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + webTopInset }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>ArtLand</Text>
        <Pressable
          onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
          style={({ pressed }) => [
            styles.headerButton,
            {
              backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
              opacity: pressed ? 0.7 : 1,
              transform: [{ scale: pressed ? 0.9 : 1 }],
            },
          ]}
        >
          <Ionicons name="create-outline" size={20} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollContent}
        contentContainerStyle={{ paddingBottom: 40 + webBottomInset }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Quick Actions Section */}
          <View style={styles.sectionContainer}>
            <Text style={[styles.sectionLabel, { color: colors.text }]}>
              {language === 'en' ? 'Quick Actions' : language === 'bn' ? 'দ্রুত অ্যাকশন' : 'त्वरित क्रियाएं'}
            </Text>
            <View style={styles.grid2Col}>
              <ActionCard
                icon="auto-fix"
                iconType="material"
                title={t('magicCreate')}
                subtitle={language === 'en' ? 'Auto-fix' : language === 'bn' ? 'স্বয়ংক্রিয়' : 'स्वचालित'}
                gradient={['#8B5CF6', '#A855F7']}
                onPress={handleMagic}
              />
              <ActionCard
                icon="image-outline"
                iconType="ionicon"
                title={t('fromGallery')}
                subtitle={language === 'en' ? 'Gallery' : language === 'bn' ? 'গ্যালারি' : 'गैलरी'}
                gradient={['#10B981', '#34D399']}
                onPress={handleGallery}
              />
              <ActionCard
                icon="edit-3"
                iconType="material"
                title={t('blankCanvas')}
                subtitle={language === 'en' ? 'Blank' : language === 'bn' ? 'খালি' : 'खाली'}
                gradient={['#EF4444', '#F87171']}
                onPress={handleBlank}
              />
              <ActionCard
                icon="text-outline"
                iconType="ionicon"
                title={t('chooseQuote')}
                subtitle={language === 'en' ? 'Quote' : language === 'bn' ? 'উদ্ধৃতি' : 'उद्धरण'}
                gradient={['#0891B2', '#22D3EE']}
                onPress={handleChooseQuote}
              />
            </View>
          </View>

          {/* Divider */}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          {/* Creative Tools Section */}
          <View style={styles.sectionContainer}>
            <Text style={[styles.sectionLabel, { color: colors.text }]}>
              {language === 'en' ? 'Creative Tools' : language === 'bn' ? 'ক্রিয়েটিভ টুলস' : 'क्रिएटिव टूल्स'}
            </Text>
            <View style={styles.grid2Col}>
              <ToolCard
                icon="format-text-variant"
                iconType="material"
                title={language === 'en' ? 'Stylish Text' : language === 'bn' ? 'স্টাইলিশ টেক্সট' : 'स्टाइलिश टेक्स्ट'}
                subtitle={language === 'en' ? '500+ styles' : language === 'bn' ? '৫০০+ স্টাইল' : '500+ स्टाइल'}
                gradient={['#F59E0B', '#FBBF24']}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push('/text-generator');
                }}
              />
              <ToolCard
                icon="person-circle-outline"
                iconType="ionicon"
                title={language === 'en' ? 'Bio Maker' : language === 'bn' ? 'বায়ো মেকার' : 'बायो मेकर'}
                subtitle={language === 'en' ? 'Social media' : language === 'bn' ? 'সোশ্যাল' : 'सोशल'}
                gradient={['#EC4899', '#F43F5E']}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push('/bio-maker');
                }}
              />
              <ToolCard
                icon="web"
                iconType="material"
                title={language === 'en' ? 'Landing Page' : language === 'bn' ? 'ল্যান্ডিং পেজ' : 'लैंडिंग पेज'}
                subtitle={language === 'en' ? 'Bio pages' : language === 'bn' ? 'বায়ো পেজ' : 'बायो पेज'}
                gradient={['#6366F1', '#8B5CF6']}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push('/landing-bio');
                }}
              />
              <ToolCard
                icon="document-text-outline"
                iconType="ionicon"
                title={language === 'en' ? 'CV / Resume' : language === 'bn' ? 'সিভি / রিজিউম' : 'सीवी / रिज्यूमे'}
                subtitle={language === 'en' ? 'Professional' : language === 'bn' ? 'পেশাদার' : 'पेशेवर'}
                gradient={['#0D9488', '#14B8A6']}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push('/cv-maker');
                }}
              />
            </View>
          </View>

          {/* Recent Projects Section */}
          {recentProjects.length > 0 && (
            <View style={styles.sectionContainer}>
              <Text style={[styles.sectionLabel, { color: colors.text }]}>
                {language === 'en' ? 'Recent Projects' : language === 'bn' ? 'সাম্প্রতিক প্রজেক্ট' : 'हाल के प्रोजेक्ट'}
              </Text>
              <View style={styles.recentList}>
                {recentProjects.map((proj, idx) => (
                  <Pressable
                    key={proj.id}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      router.push({ pathname: '/editor', params: { projectId: proj.id } });
                    }}
                    style={({ pressed }) => [
                      styles.recentItem,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                        opacity: pressed ? 0.7 : 1,
                        transform: [{ scale: pressed ? 0.98 : 1 }],
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.recentItemIcon,
                        { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' },
                      ]}
                    >
                      <Ionicons name="document-outline" size={20} color={colors.text} />
                    </View>
                    <View style={styles.recentItemContent}>
                      <Text
                        style={[styles.recentItemTitle, { color: colors.text }]}
                        numberOfLines={1}
                      >
                        {proj.state?.textLayers?.[0]?.text ||
                          (language === 'en'
                            ? `Project ${idx + 1}`
                            : language === 'bn'
                            ? `প্রজেক্ট ${idx + 1}`
                            : `प्रोजेक्ट ${idx + 1}`)}
                      </Text>
                      <Text style={[styles.recentItemTime, { color: colors.textTertiary }]}>
                        {new Date(proj.timestamp).toLocaleDateString()}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {/* Ad Placeholder */}
          <BannerAd placement="banner_create" />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 32,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: -0.5,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    gap: 24,
  },
  sectionContainer: {
    gap: 12,
  },
  sectionLabel: {
    fontSize: 18,
    fontFamily: 'Poppins_600SemiBold',
    letterSpacing: -0.3,
  },
  grid2Col: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  actionCard: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 24,
    borderRadius: 20,
    gap: 8,
    aspectRatio: 1,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
    color: '#fff',
    textAlign: 'center',
  },
  cardSubtitle: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },
  toolCard: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    borderRadius: 20,
    gap: 8,
    aspectRatio: 1,
  },
  toolIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  toolTitle: {
    fontSize: 14,
    fontFamily: 'Poppins_600SemiBold',
    color: '#fff',
    textAlign: 'center',
  },
  toolSubtitle: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  recentList: {
    gap: 8,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  recentItemIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recentItemContent: {
    flex: 1,
  },
  recentItemTitle: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 2,
  },
  recentItemTime: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
});
