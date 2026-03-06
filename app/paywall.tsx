import React, { useState } from 'react';
import {
  StyleSheet, Text, View, Pressable, ScrollView, Platform,
  ActivityIndicator, Dimensions,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/lib/theme';
import { useLanguage } from '@/lib/i18n';
import { useSubscription, PREMIUM_FEATURES } from '@/lib/subscription';
import { useToast } from '@/lib/toast';

const { width: SW } = Dimensions.get('window');

const FEATURES_LIST = [
  { icon: 'color-palette', label: 'All Premium Templates', labelBn: 'সব প্রিমিয়াম টেমপ্লেট', labelHi: 'सभी प्रीमियम टेम्पलेट' },
  { icon: 'text', label: 'All Premium Fonts', labelBn: 'সব প্রিমিয়াম ফন্ট', labelHi: 'सभी प्रीमियम फ़ॉन्ट' },
  { icon: 'ban', label: 'No Ads', labelBn: 'বিজ্ঞাপন নেই', labelHi: 'कोई विज्ञापन नहीं' },
  { icon: 'image', label: 'HD Export Quality', labelBn: 'HD এক্সপোর্ট কোয়ালিটি', labelHi: 'HD एक्सपोर्ट क्वालिटी' },
  { icon: 'shapes', label: 'Premium Shapes & Stickers', labelBn: 'প্রিমিয়াম শেপ ও স্টিকার', labelHi: 'प्रीमियम शेप और स्टिकर' },
  { icon: 'sparkles', label: 'Advanced Effects', labelBn: 'অ্যাডভান্সড ইফেক্ট', labelHi: 'एडवांस्ड इफेक्ट' },
  { icon: 'infinite', label: 'Unlimited Projects', labelBn: 'সীমাহীন প্রজেক্ট', labelHi: 'अनलिमिटेड प्रोजेक्ट' },
  { icon: 'headset', label: 'Priority Support', labelBn: 'অগ্রাধিকার সাপোর্ট', labelHi: 'प्राथमिकता सपोर्ट' },
];

type PlanType = 'weekly' | 'monthly' | 'yearly';

const PLANS: { id: PlanType; label: string; labelBn: string; labelHi: string; price: string; period: string; badge?: string; savings?: string }[] = [
  { id: 'weekly', label: 'Weekly', labelBn: 'সাপ্তাহিক', labelHi: 'साप्ताहिक', price: '$0.99', period: '/week' },
  { id: 'monthly', label: 'Monthly', labelBn: 'মাসিক', labelHi: 'मासिक', price: '$2.99', period: '/month', badge: 'Popular' },
  { id: 'yearly', label: 'Yearly', labelBn: 'বার্ষিক', labelHi: 'वार्षिक', price: '$19.99', period: '/year', savings: 'Save 44%' },
];

export default function PaywallScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { language } = useLanguage();
  const { isPremium, packages, purchasePackage, restorePurchases, isConfigured, isLoading: subLoading } = useSubscription();
  const { showToast } = useToast();

  const [selectedPlan, setSelectedPlan] = useState<PlanType>('yearly');
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const getLabel = (item: { label: string; labelBn: string; labelHi: string }) => {
    if (language === 'bn') return item.labelBn;
    if (language === 'hi') return item.labelHi;
    return item.label;
  };

  const handlePurchase = async () => {
    if (!isConfigured) {
      showToast(language === 'bn' ? 'সাবস্ক্রিপশন শীঘ্রই উপলব্ধ হবে!' : language === 'hi' ? 'सब्सक्रिप्शन जल्द ही उपलब्ध होगा!' : 'Subscriptions coming soon!', 'info');
      return;
    }

    const matchingPkg = packages.find(pkg => {
      const id = pkg.identifier.toLowerCase();
      if (selectedPlan === 'weekly') return id.includes('weekly') || id.includes('week');
      if (selectedPlan === 'monthly') return id.includes('monthly') || id.includes('month');
      if (selectedPlan === 'yearly') return id.includes('yearly') || id.includes('annual') || id.includes('year');
      return false;
    });

    if (!matchingPkg) {
      showToast('Plan not available', 'error');
      return;
    }

    setIsPurchasing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const success = await purchasePackage(matchingPkg);
    setIsPurchasing(false);

    if (success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showToast(language === 'bn' ? 'আপনি এখন প্রিমিয়াম সদস্য!' : language === 'hi' ? 'आप अब प्रीमियम सदस्य हैं!' : 'You are now a Premium member!', 'success');
      setTimeout(() => router.back(), 1500);
    }
  };

  const handleRestore = async () => {
    if (!isConfigured) {
      showToast('Store not configured yet', 'info');
      return;
    }

    setIsRestoring(true);
    const success = await restorePurchases();
    setIsRestoring(false);

    if (success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showToast(language === 'bn' ? 'আপনার সাবস্ক্রিপশন ফিরে এসেছে।' : language === 'hi' ? 'आपकी सब्सक्रिप्शन वापस आ गई।' : 'Your subscription has been restored.', 'success');
      setTimeout(() => router.back(), 1500);
    } else {
      showToast(language === 'bn' ? 'কোনো সক্রিয় সাবস্ক্রিপশন পাওয়া যায়নি।' : language === 'hi' ? 'कोई सक्रिय सब्सक्रिप्शन नहीं मिली।' : 'No active subscription found.', 'warning');
    }
  };

  if (isPremium) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: insets.top + webTopInset + 10 }]}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="close" size={24} color={colors.text} />
          </Pressable>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 }}>
          <LinearGradient colors={['#F59E0B', '#EF4444', '#EC4899']} style={styles.premiumBadgeLg}>
            <Ionicons name="diamond" size={48} color="#fff" />
          </LinearGradient>
          <Text style={[styles.premiumTitle, { color: colors.text }]}>
            {language === 'bn' ? 'আপনি প্রিমিয়াম সদস্য!' : language === 'hi' ? 'आप प्रीमियम सदस्य हैं!' : 'You are Premium!'}
          </Text>
          <Text style={[styles.premiumDesc, { color: colors.textSecondary }]}>
            {language === 'bn' ? 'সব প্রিমিয়াম ফিচার আনলক হয়েছে।' : language === 'hi' ? 'सभी प्रीमियम फीचर अनलॉक हैं।' : 'All premium features are unlocked.'}
          </Text>
          <Pressable onPress={() => router.back()} style={[styles.continueBtn, { backgroundColor: colors.primary }]}>
            <Text style={styles.continueBtnText}>
              {language === 'bn' ? 'চালিয়ে যান' : language === 'hi' ? 'जारी रखें' : 'Continue'}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + webTopInset + 10 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="close" size={24} color={colors.text} />
        </Pressable>
        <Pressable onPress={handleRestore} disabled={isRestoring} style={styles.restoreBtn}>
          {isRestoring ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Text style={[styles.restoreText, { color: colors.primary }]}>
              {language === 'bn' ? 'পুনরুদ্ধার' : language === 'hi' ? 'रिस्टोर' : 'Restore'}
            </Text>
          )}
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <LinearGradient
          colors={['#F59E0B', '#EF4444', '#EC4899']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.crownBadge}
        >
          <Ionicons name="diamond" size={36} color="#fff" />
        </LinearGradient>

        <Text style={[styles.title, { color: colors.text }]}>
          {language === 'bn' ? 'ArtLand Pro' : language === 'hi' ? 'ArtLand Pro' : 'ArtLand Pro'}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {language === 'bn' ? 'সব ফিচার আনলক করুন' : language === 'hi' ? 'सभी फीचर अनलॉक करें' : 'Unlock all features'}
        </Text>

        <View style={[styles.featuresCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {FEATURES_LIST.map((feature, idx) => (
            <View key={idx} style={[styles.featureRow, idx < FEATURES_LIST.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border + '40' }]}>
              <View style={[styles.featureIconBg, { backgroundColor: '#F59E0B15' }]}>
                <Ionicons name={feature.icon as any} size={18} color="#F59E0B" />
              </View>
              <Text style={[styles.featureText, { color: colors.text }]}>{getLabel(feature)}</Text>
              <Ionicons name="checkmark-circle" size={20} color="#22C55E" />
            </View>
          ))}
        </View>

        <Text style={[styles.planSectionTitle, { color: colors.text }]}>
          {language === 'bn' ? 'একটি প্ল্যান বেছে নিন' : language === 'hi' ? 'एक प्लान चुनें' : 'Choose a Plan'}
        </Text>

        {PLANS.map(plan => {
          const isSelected = selectedPlan === plan.id;
          return (
            <Pressable
              key={plan.id}
              onPress={() => {
                setSelectedPlan(plan.id);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={[
                styles.planCard,
                {
                  backgroundColor: isSelected ? colors.primaryLight : colors.card,
                  borderColor: isSelected ? colors.primary : colors.border,
                },
              ]}
            >
              <View style={styles.planRadio}>
                <View style={[styles.radioOuter, { borderColor: isSelected ? colors.primary : colors.border }]}>
                  {isSelected && <View style={[styles.radioInner, { backgroundColor: colors.primary }]} />}
                </View>
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={[styles.planName, { color: colors.text }]}>{getLabel(plan)}</Text>
                  {plan.badge && (
                    <View style={styles.popularBadge}>
                      <Text style={styles.popularText}>{plan.badge}</Text>
                    </View>
                  )}
                </View>
                {plan.savings && (
                  <Text style={[styles.savingsText, { color: '#22C55E' }]}>{plan.savings}</Text>
                )}
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[styles.planPrice, { color: colors.text }]}>{plan.price}</Text>
                <Text style={[styles.planPeriod, { color: colors.textTertiary }]}>{plan.period}</Text>
              </View>
            </Pressable>
          );
        })}

        <Pressable
          onPress={handlePurchase}
          disabled={isPurchasing}
          style={{ marginTop: 24, borderRadius: 16, overflow: 'hidden', opacity: isPurchasing ? 0.7 : 1 }}
        >
          <LinearGradient
            colors={['#F59E0B', '#EF4444']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.purchaseBtn}
          >
            {isPurchasing ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Ionicons name="diamond" size={20} color="#fff" />
                <Text style={styles.purchaseBtnText}>
                  {language === 'bn' ? 'সাবস্ক্রাইব করুন' : language === 'hi' ? 'सब्सक्राइब करें' : 'Subscribe Now'}
                </Text>
              </>
            )}
          </LinearGradient>
        </Pressable>

        <Text style={[styles.legal, { color: colors.textTertiary }]}>
          {language === 'bn'
            ? 'সাবস্ক্রিপশন নিশ্চিতকরণে চার্জ করা হবে। যেকোনো সময় বাতিল করা যাবে। শর্তাবলী প্রযোজ্য।'
            : language === 'hi'
            ? 'सब्सक्रिप्शन की पुष्टि पर चार्ज किया जाएगा। किसी भी समय रद्द करें। नियम और शर्तें लागू।'
            : 'Payment will be charged on confirmation. Cancel anytime. Terms apply.'}
        </Text>

        <View style={{ height: insets.bottom + 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingBottom: 8,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  restoreBtn: { paddingHorizontal: 12, paddingVertical: 8 },
  restoreText: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  scrollContent: { paddingHorizontal: 20, alignItems: 'center' },
  crownBadge: {
    width: 80, height: 80, borderRadius: 40,
    alignItems: 'center', justifyContent: 'center',
    marginTop: 12, marginBottom: 16,
    shadowColor: '#F59E0B', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4, shadowRadius: 12, elevation: 8,
  },
  title: { fontSize: 28, fontFamily: 'Poppins_700Bold', textAlign: 'center' },
  subtitle: { fontSize: 15, fontFamily: 'Inter_400Regular', textAlign: 'center', marginTop: 4, marginBottom: 24 },
  featuresCard: {
    width: '100%', borderRadius: 16, borderWidth: 1, overflow: 'hidden',
    marginBottom: 24,
  },
  featureRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16, gap: 12,
  },
  featureIconBg: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  featureText: { flex: 1, fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  planSectionTitle: { fontSize: 18, fontFamily: 'Poppins_700Bold', marginBottom: 12, alignSelf: 'flex-start' },
  planCard: {
    width: '100%', flexDirection: 'row', alignItems: 'center',
    paddingVertical: 16, paddingHorizontal: 16,
    borderRadius: 14, borderWidth: 2, marginBottom: 10,
  },
  planRadio: { marginRight: 12 },
  radioOuter: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
  },
  radioInner: { width: 12, height: 12, borderRadius: 6 },
  planName: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  planPrice: { fontSize: 18, fontFamily: 'Poppins_700Bold' },
  planPeriod: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  popularBadge: {
    backgroundColor: '#F59E0B', borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 2,
  },
  popularText: { fontSize: 10, fontFamily: 'Inter_600SemiBold', color: '#fff' },
  savingsText: { fontSize: 12, fontFamily: 'Inter_600SemiBold', marginTop: 2 },
  purchaseBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, gap: 8,
  },
  purchaseBtnText: { fontSize: 17, fontFamily: 'Poppins_700Bold', color: '#fff' },
  legal: { fontSize: 11, fontFamily: 'Inter_400Regular', textAlign: 'center', marginTop: 16, lineHeight: 16 },
  premiumBadgeLg: {
    width: 100, height: 100, borderRadius: 50,
    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
  },
  premiumTitle: { fontSize: 24, fontFamily: 'Poppins_700Bold', marginBottom: 8 },
  premiumDesc: { fontSize: 15, fontFamily: 'Inter_400Regular', textAlign: 'center', marginBottom: 24 },
  continueBtn: { paddingHorizontal: 32, paddingVertical: 14, borderRadius: 14 },
  continueBtnText: { fontSize: 16, fontFamily: 'Inter_600SemiBold', color: '#fff' },
});
