import AsyncStorage from '@react-native-async-storage/async-storage';

export type AdPlacement = 'app_open' | 'banner_home' | 'banner_create' | 'banner_editor' | 'interstitial_save' | 'interstitial_share' | 'rewarded_premium_font' | 'rewarded_premium_template' | 'native_category' | 'native_feed';

export type AdType = 'banner' | 'interstitial' | 'rewarded' | 'native' | 'app_open';

export interface AdUnit {
  id: string;
  placement: AdPlacement;
  type: AdType;
  enabled: boolean;
  testId: string;
}

const AD_VERIFICATION_KEY = '@artland_ad_verified';
const AD_INTEGRITY_KEY = '@artland_ad_integrity';
const INTEGRITY_HASH = 'sc_ad_integrity_v1_2026';

// আপনার AdMob অ্যাপ আইডি এখানে বসান
// AdMob Console থেকে আপনার অ্যাপ আইডি কপি করে নিচে পেস্ট করুন
// Android: ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY
// iOS: ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY
export const AD_APP_ID = '';

export const adUnits: Record<AdPlacement, AdUnit> = {
  // আপনার প্রকৃত AdMob অ্যাড ইউনিট আইডি 'id' ফিল্ডে বসান
  // অথবা নিচের setAdUnitIds() ফাংশন ব্যবহার করুন
  // টেস্ট আইডি গুলো ডেভেলপমেন্ট মোডে স্বয়ংক্রিয়ভাবে ব্যবহৃত হবে
  app_open: {
    id: '',
    placement: 'app_open',
    type: 'app_open',
    enabled: true,
    testId: 'ca-app-pub-3940256099942544/9257395921',
  },
  banner_home: {
    id: '',
    placement: 'banner_home',
    type: 'banner',
    enabled: true,
    testId: 'ca-app-pub-3940256099942544/6300978111',
  },
  banner_create: {
    id: '',
    placement: 'banner_create',
    type: 'banner',
    enabled: true,
    testId: 'ca-app-pub-3940256099942544/6300978111',
  },
  banner_editor: {
    id: '',
    placement: 'banner_editor',
    type: 'banner',
    enabled: true,
    testId: 'ca-app-pub-3940256099942544/6300978111',
  },
  interstitial_save: {
    id: '',
    placement: 'interstitial_save',
    type: 'interstitial',
    enabled: true,
    testId: 'ca-app-pub-3940256099942544/1033173712',
  },
  interstitial_share: {
    id: '',
    placement: 'interstitial_share',
    type: 'interstitial',
    enabled: true,
    testId: 'ca-app-pub-3940256099942544/1033173712',
  },
  rewarded_premium_font: {
    id: '',
    placement: 'rewarded_premium_font',
    type: 'rewarded',
    enabled: true,
    testId: 'ca-app-pub-3940256099942544/5224354917',
  },
  rewarded_premium_template: {
    id: '',
    placement: 'rewarded_premium_template',
    type: 'rewarded',
    enabled: true,
    testId: 'ca-app-pub-3940256099942544/5224354917',
  },
  native_category: {
    id: '',
    placement: 'native_category',
    type: 'native',
    enabled: true,
    testId: 'ca-app-pub-3940256099942544/2247696110',
  },
  native_feed: {
    id: '',
    placement: 'native_feed',
    type: 'native',
    enabled: true,
    testId: 'ca-app-pub-3940256099942544/2247696110',
  },
};

// আপনার প্রকৃত অ্যাড ইউনিট আইডি সেট করতে এই ফাংশন ব্যবহার করুন
// উদাহরণ: setAdUnitIds({ banner_home: 'ca-app-pub-XXXXX/YYYYY', interstitial_save: 'ca-app-pub-XXXXX/ZZZZZ' })
export function setAdUnitIds(ids: Partial<Record<AdPlacement, string>>): void {
  for (const [placement, id] of Object.entries(ids)) {
    if (placement in adUnits) {
      adUnits[placement as AdPlacement].id = id;
    }
  }
}

export function getAdUnitId(placement: AdPlacement): string {
  const unit = adUnits[placement];
  if (!unit || !unit.enabled) return '';
  // ডেভেলপমেন্ট মোডে টেস্ট আইডি ব্যবহার করুন, প্রোডাকশনে প্রকৃত আইডি
  if (__DEV__) {
    return unit.testId;
  }
  return unit.id || unit.testId;
}

export function isAdEnabled(placement: AdPlacement): boolean {
  const unit = adUnits[placement];
  return unit?.enabled ?? false;
}

export function getAdConfig() {
  return {
    showFrequency: {
      interstitial: 3,
      rewarded: 1,
    },
    cooldownMs: {
      interstitial: 60000,
      banner: 30000,
    },
    placements: Object.keys(adUnits) as AdPlacement[],
  };
}

export async function verifyAdIntegrity(): Promise<boolean> {
  try {
    const stored = await AsyncStorage.getItem(AD_INTEGRITY_KEY);
    if (!stored) {
      await AsyncStorage.setItem(AD_INTEGRITY_KEY, INTEGRITY_HASH);
      await AsyncStorage.setItem(AD_VERIFICATION_KEY, 'true');
      return true;
    }
    if (stored !== INTEGRITY_HASH) {
      await AsyncStorage.setItem(AD_VERIFICATION_KEY, 'false');
      return false;
    }
    const verified = await AsyncStorage.getItem(AD_VERIFICATION_KEY);
    return verified === 'true';
  } catch {
    return true;
  }
}

export async function setAdVerified(verified: boolean): Promise<void> {
  await AsyncStorage.setItem(AD_VERIFICATION_KEY, verified ? 'true' : 'false');
  if (verified) {
    await AsyncStorage.setItem(AD_INTEGRITY_KEY, INTEGRITY_HASH);
  }
}

export function getAdPlacementInfo(placement: AdPlacement): {
  frequency: string;
  description: string;
} {
  const info: Record<AdPlacement, { frequency: string; description: string }> = {
    app_open: { frequency: 'On app launch', description: 'Shown when app opens' },
    banner_home: { frequency: 'Always visible', description: 'Banner on home screen' },
    banner_create: { frequency: 'Always visible', description: 'Banner on create screen' },
    banner_editor: { frequency: 'Always visible', description: 'Banner in editor' },
    interstitial_save: { frequency: 'Every 3rd save', description: 'After saving poster' },
    interstitial_share: { frequency: 'Every 3rd share', description: 'After sharing poster' },
    rewarded_premium_font: { frequency: 'On demand', description: 'Unlock premium fonts' },
    rewarded_premium_template: { frequency: 'On demand', description: 'Unlock premium templates' },
    native_category: { frequency: 'In list', description: 'Native ad in category list' },
    native_feed: { frequency: 'In feed', description: 'Native ad in quote feed' },
  };
  return info[placement];
}
