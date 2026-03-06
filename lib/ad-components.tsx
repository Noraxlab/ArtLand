import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Pressable, StyleSheet, Dimensions, Modal, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/lib/theme';
import { AdPlacement, adUnits, getAdUnitId, isAdEnabled, getAdPlacementInfo } from '@/lib/adsstore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const INTERSTITIAL_COOLDOWN_KEY = '@al_interstitial_cooldown';
const INTERSTITIAL_COUNT_KEY = '@al_interstitial_count';

const STANDARD_BANNER_HEIGHT = 50;

let RNGoogleMobileAds: any = null;
try {
  RNGoogleMobileAds = require('react-native-google-mobile-ads');
} catch {
}

function hasNativeAdSDK(): boolean {
  return RNGoogleMobileAds !== null && Platform.OS !== 'web';
}

export function BannerAd({ placement, style }: { placement: AdPlacement; style?: any }) {
  const { colors } = useTheme();

  if (Platform.OS === 'web') return null;
  if (!isAdEnabled(placement)) return null;

  const adUnitId = getAdUnitId(placement);

  if (hasNativeAdSDK() && adUnitId) {
    const { BannerAd: NativeBanner, BannerAdSize } = RNGoogleMobileAds;
    return (
      <View style={style}>
        <NativeBanner
          unitId={adUnitId}
          size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
          requestOptions={{ requestNonPersonalizedAdsOnly: true }}
          onAdFailedToLoad={(error: any) => {
            console.log(`Banner ad failed to load for ${placement}:`, error);
          }}
        />
      </View>
    );
  }

  return (
    <View style={[adStyles.banner, { backgroundColor: '#F0F0F0', borderColor: '#E0E0E0' }, style]}>
      <View style={adStyles.bannerContent}>
        <Text style={adStyles.bannerAdLabel}>Ad</Text>
        <View style={adStyles.bannerPlaceholderArea}>
          <View style={adStyles.bannerPlaceholderIcon}>
            <Ionicons name="image-outline" size={20} color="#999" />
          </View>
          <View style={{ flex: 1 }}>
            <View style={[adStyles.bannerPlaceholderLine, { width: '70%' }]} />
            <View style={[adStyles.bannerPlaceholderLine, { width: '50%', marginTop: 4 }]} />
          </View>
        </View>
      </View>
    </View>
  );
}

export function useInterstitialAd(placement: AdPlacement) {
  const [showAd, setShowAd] = useState(false);
  const nativeAdRef = useRef<any>(null);
  const countRef = useRef(0);

  useEffect(() => {
    if (hasNativeAdSDK()) {
      const adUnitId = getAdUnitId(placement);
      if (adUnitId) {
        const { InterstitialAd, AdEventType } = RNGoogleMobileAds;
        const interstitial = InterstitialAd.createForAdRequest(adUnitId, {
          requestNonPersonalizedAdsOnly: true,
        });
        interstitial.addAdEventListener(AdEventType.LOADED, () => {
          nativeAdRef.current = interstitial;
        });
        interstitial.addAdEventListener(AdEventType.CLOSED, () => {
          setShowAd(false);
          interstitial.load();
        });
        interstitial.load();
        return () => { interstitial.removeAllListeners(); };
      }
    }
  }, [placement]);

  const triggerAd = async () => {
    if (Platform.OS === 'web') return false;
    if (!isAdEnabled(placement)) return false;

    try {
      const cooldownStr = await AsyncStorage.getItem(INTERSTITIAL_COOLDOWN_KEY);
      if (cooldownStr) {
        const lastShown = parseInt(cooldownStr, 10);
        if (Date.now() - lastShown < 60000) return false;
      }

      const countStr = await AsyncStorage.getItem(INTERSTITIAL_COUNT_KEY + '_' + placement);
      const count = countStr ? parseInt(countStr, 10) : 0;
      const newCount = count + 1;
      await AsyncStorage.setItem(INTERSTITIAL_COUNT_KEY + '_' + placement, newCount.toString());

      if (newCount % 3 === 0) {
        if (nativeAdRef.current && hasNativeAdSDK()) {
          nativeAdRef.current.show();
          await AsyncStorage.setItem(INTERSTITIAL_COOLDOWN_KEY, Date.now().toString());
          return true;
        }
        setShowAd(true);
        await AsyncStorage.setItem(INTERSTITIAL_COOLDOWN_KEY, Date.now().toString());
        return true;
      }
    } catch {}
    return false;
  };

  const dismissAd = () => setShowAd(false);

  return { showAd, triggerAd, dismissAd };
}

export function InterstitialAdModal({ visible, onDismiss, placement }: {
  visible: boolean;
  onDismiss: () => void;
  placement: AdPlacement;
}) {
  const { colors } = useTheme();
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (!visible) {
      setCountdown(5);
      return;
    }
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [visible]);

  if (Platform.OS === 'web') return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={countdown === 0 ? onDismiss : undefined}>
      <View style={adStyles.interstitialOverlay}>
        <View style={[adStyles.interstitialCard, { backgroundColor: colors.card }]}>
          {countdown > 0 ? (
            <View style={adStyles.countdownWrap}>
              <Text style={[adStyles.countdownText, { color: colors.textSecondary }]}>{countdown}</Text>
            </View>
          ) : (
            <Pressable onPress={onDismiss} style={adStyles.closeBtn}>
              <Ionicons name="close" size={24} color={colors.text} />
            </Pressable>
          )}
          <View style={adStyles.interstitialContent}>
            <View style={adStyles.interstitialPlaceholder}>
              <Ionicons name="image-outline" size={64} color="#CCC" />
              <Text style={adStyles.interstitialAdBadge}>Ad</Text>
            </View>
            <View style={adStyles.interstitialCtaArea}>
              <View style={[adStyles.placeholderLine, { width: '60%', height: 14 }]} />
              <View style={[adStyles.placeholderLine, { width: '80%', height: 10, marginTop: 8 }]} />
              <View style={adStyles.interstitialCtaButton}>
                <Text style={adStyles.interstitialCtaText}>Learn More</Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function RewardedAdModal({ visible, onDismiss, onReward, placement }: {
  visible: boolean;
  onDismiss: () => void;
  onReward: () => void;
  placement: AdPlacement;
}) {
  const { colors } = useTheme();
  const info = getAdPlacementInfo(placement);
  const [watching, setWatching] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!watching) return;
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          onReward();
          return 100;
        }
        return prev + 5;
      });
    }, 150);
    return () => clearInterval(timer);
  }, [watching]);

  useEffect(() => {
    if (!visible) {
      setWatching(false);
      setProgress(0);
    }
  }, [visible]);

  if (Platform.OS === 'web') return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
      <View style={adStyles.interstitialOverlay}>
        <View style={[adStyles.interstitialCard, { backgroundColor: colors.card }]}>
          <Pressable onPress={onDismiss} style={adStyles.closeBtn}>
            <Ionicons name="close" size={24} color={colors.text} />
          </Pressable>
          <View style={adStyles.interstitialContent}>
            <Ionicons name="gift-outline" size={48} color="#F59E0B" />
            <Text style={[adStyles.rewardTitle, { color: colors.text }]}>{info.description}</Text>
            <Text style={[adStyles.rewardSubtitle, { color: colors.textSecondary }]}>
              Watch a short ad to unlock
            </Text>
            {watching ? (
              <View style={adStyles.progressWrap}>
                <View style={adStyles.rewardVideoPlaceholder}>
                  <Ionicons name="play-circle-outline" size={48} color="#CCC" />
                  <Text style={adStyles.rewardAdBadge}>Ad</Text>
                </View>
                <View style={[adStyles.progressBar, { backgroundColor: colors.inputBg }]}>
                  <View style={[adStyles.progressFill, { width: `${progress}%` }]} />
                </View>
                <Text style={[adStyles.progressText, { color: colors.textSecondary }]}>{Math.round(progress / 100 * 30)}s / 30s</Text>
              </View>
            ) : (
              <Pressable
                onPress={() => setWatching(true)}
                style={[adStyles.watchBtn, { backgroundColor: '#F59E0B' }]}
              >
                <Ionicons name="play" size={18} color="#fff" />
                <Text style={adStyles.watchBtnText}>Watch Ad</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function NativeAdCard({ placement, style }: { placement: AdPlacement; style?: any }) {
  const { colors } = useTheme();

  if (Platform.OS === 'web') return null;
  if (!isAdEnabled(placement)) return null;

  return (
    <View style={[adStyles.nativeAd, { backgroundColor: colors.card, borderColor: colors.border }, style]}>
      <View style={adStyles.nativeAdHeader}>
        <View style={[adStyles.nativeAdIcon, { backgroundColor: '#E8E8E8' }]}>
          <Ionicons name="business-outline" size={20} color="#999" />
        </View>
        <View style={{ flex: 1 }}>
          <View style={[adStyles.placeholderLine, { width: '50%', height: 12 }]} />
          <View style={[adStyles.placeholderLine, { width: '30%', height: 10, marginTop: 4 }]} />
        </View>
        <Text style={[adStyles.nativeAdBadge, { color: '#888', borderColor: '#CCC' }]}>Ad</Text>
      </View>
      <View style={[adStyles.nativeAdBody, { backgroundColor: '#F0F0F0' }]}>
        <Ionicons name="image-outline" size={32} color="#BBB" />
      </View>
      <View style={adStyles.nativeAdFooter}>
        <View style={[adStyles.placeholderLine, { width: '70%', height: 10 }]} />
        <View style={adStyles.nativeAdCtaBtn}>
          <Text style={adStyles.nativeAdCtaText}>Install</Text>
        </View>
      </View>
    </View>
  );
}

const adStyles = StyleSheet.create({
  banner: {
    height: STANDARD_BANNER_HEIGHT,
    marginHorizontal: 0,
    marginVertical: 0,
    overflow: 'hidden',
    borderBottomWidth: 1,
  },
  bannerContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  bannerAdLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#F59E0B',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 2,
    overflow: 'hidden',
    marginRight: 8,
  },
  bannerPlaceholderArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bannerPlaceholderIcon: {
    width: 36,
    height: 36,
    borderRadius: 6,
    backgroundColor: '#E0E0E0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerPlaceholderLine: {
    height: 8,
    backgroundColor: '#D0D0D0',
    borderRadius: 4,
  },
  interstitialOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  interstitialCard: {
    width: SCREEN_WIDTH * 0.9,
    borderRadius: 16,
    overflow: 'hidden',
  },
  closeBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  countdownWrap: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.15)',
    zIndex: 10,
  },
  countdownText: {
    fontSize: 16,
    fontWeight: '700',
  },
  interstitialContent: {
    alignItems: 'center',
    padding: 0,
  },
  interstitialPlaceholder: {
    width: '100%',
    height: SCREEN_WIDTH * 0.7,
    backgroundColor: '#E8E8E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  interstitialAdBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    fontSize: 10,
    fontWeight: '700',
    color: '#F59E0B',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    overflow: 'hidden',
  },
  interstitialCtaArea: {
    width: '100%',
    padding: 20,
    alignItems: 'center',
  },
  placeholderLine: {
    backgroundColor: '#D0D0D0',
    borderRadius: 4,
  },
  interstitialCtaButton: {
    marginTop: 16,
    backgroundColor: '#4285F4',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  interstitialCtaText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  rewardTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 4,
  },
  rewardSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  rewardVideoPlaceholder: {
    width: '100%',
    height: 160,
    backgroundColor: '#E8E8E8',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  rewardAdBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    fontSize: 10,
    fontWeight: '700',
    color: '#F59E0B',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressWrap: {
    width: '100%',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    paddingHorizontal: 20,
  },
  progressBar: {
    width: '100%',
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    backgroundColor: '#E0E0E0',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#F59E0B',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
  },
  watchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    marginTop: 16,
  },
  watchBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  nativeAd: {
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  nativeAdHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
  },
  nativeAdIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nativeAdBadge: {
    fontSize: 10,
    fontWeight: '600',
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  nativeAdBody: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nativeAdFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
  },
  nativeAdCtaBtn: {
    backgroundColor: '#4285F4',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 6,
  },
  nativeAdCtaText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
});
