import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode, useCallback } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Purchases, { PurchasesPackage, CustomerInfo, LOG_LEVEL } from 'react-native-purchases';

const REVENUECAT_ANDROID_KEY = '';
const REVENUECAT_IOS_KEY = '';
const PREMIUM_ENTITLEMENT_ID = 'premium';
const SUB_STATUS_KEY = '@artland_sub_status';

type SubscriptionPlan = 'free' | 'weekly' | 'monthly' | 'yearly' | 'lifetime';

interface SubscriptionContextValue {
  isPremium: boolean;
  currentPlan: SubscriptionPlan;
  packages: PurchasesPackage[];
  isLoading: boolean;
  purchasePackage: (pkg: PurchasesPackage) => Promise<boolean>;
  restorePurchases: () => Promise<boolean>;
  checkSubscription: () => Promise<void>;
  isConfigured: boolean;
}

const SubscriptionContext = createContext<SubscriptionContextValue | null>(null);

const PREMIUM_FEATURES = {
  allTemplates: true,
  allFonts: true,
  noAds: true,
  hdExport: true,
  customBranding: true,
  unlimitedProjects: true,
  premiumShapes: true,
  premiumStickers: true,
  advancedEffects: true,
  prioritySupport: true,
};

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [isPremium, setIsPremium] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<SubscriptionPlan>('free');
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isConfigured, setIsConfigured] = useState(false);

  useEffect(() => {
    initializePurchases();
  }, []);

  const initializePurchases = async () => {
    try {
      const cachedStatus = await AsyncStorage.getItem(SUB_STATUS_KEY);
      if (cachedStatus) {
        const parsed = JSON.parse(cachedStatus);
        setIsPremium(parsed.isPremium || false);
        setCurrentPlan(parsed.plan || 'free');
      }

      const apiKey = Platform.OS === 'ios' ? REVENUECAT_IOS_KEY : REVENUECAT_ANDROID_KEY;

      if (apiKey) {
        Purchases.setLogLevel(LOG_LEVEL.DEBUG);
        await Purchases.configure({ apiKey });
        setIsConfigured(true);
        await fetchOfferings();
        await checkSubscriptionStatus();
      } else {
        setIsConfigured(false);
      }
    } catch (err) {
      console.log('RevenueCat init:', err);
      setIsConfigured(false);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchOfferings = async () => {
    try {
      const offerings = await Purchases.getOfferings();
      if (offerings.current) {
        setPackages(offerings.current.availablePackages);
      }
    } catch (err) {
      console.log('Fetch offerings error:', err);
    }
  };

  const checkSubscriptionStatus = async () => {
    try {
      const customerInfo = await Purchases.getCustomerInfo();
      updatePremiumStatus(customerInfo);
    } catch (err) {
      console.log('Check subscription error:', err);
    }
  };

  const updatePremiumStatus = useCallback(async (customerInfo: CustomerInfo) => {
    const premium = customerInfo.entitlements.active[PREMIUM_ENTITLEMENT_ID] !== undefined;
    setIsPremium(premium);

    let plan: SubscriptionPlan = 'free';
    const activeEntitlement = customerInfo.entitlements.active[PREMIUM_ENTITLEMENT_ID];
    if (activeEntitlement) {
      const id = activeEntitlement.productIdentifier.toLowerCase();
      if (id.includes('lifetime')) plan = 'lifetime';
      else if (id.includes('yearly') || id.includes('annual')) plan = 'yearly';
      else if (id.includes('monthly')) plan = 'monthly';
      else if (id.includes('weekly')) plan = 'weekly';
      else plan = 'monthly';
    }
    setCurrentPlan(plan);

    await AsyncStorage.setItem(SUB_STATUS_KEY, JSON.stringify({ isPremium: premium, plan }));
  }, []);

  const purchasePackage = useCallback(async (pkg: PurchasesPackage): Promise<boolean> => {
    try {
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      updatePremiumStatus(customerInfo);
      return customerInfo.entitlements.active[PREMIUM_ENTITLEMENT_ID] !== undefined;
    } catch (err: any) {
      if (!err.userCancelled) {
        console.log('Purchase error:', err);
      }
      return false;
    }
  }, [updatePremiumStatus]);

  const restorePurchases = useCallback(async (): Promise<boolean> => {
    try {
      const customerInfo = await Purchases.restorePurchases();
      updatePremiumStatus(customerInfo);
      return customerInfo.entitlements.active[PREMIUM_ENTITLEMENT_ID] !== undefined;
    } catch (err) {
      console.log('Restore error:', err);
      return false;
    }
  }, [updatePremiumStatus]);

  const checkSubscription = useCallback(async () => {
    if (isConfigured) {
      await checkSubscriptionStatus();
    }
  }, [isConfigured]);

  const value = useMemo(() => ({
    isPremium,
    currentPlan,
    packages,
    isLoading,
    purchasePackage,
    restorePurchases,
    checkSubscription,
    isConfigured,
  }), [isPremium, currentPlan, packages, isLoading, purchasePackage, restorePurchases, checkSubscription, isConfigured]);

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription() {
  const context = useContext(SubscriptionContext);
  if (!context) {
    return {
      isPremium: false,
      currentPlan: 'free' as SubscriptionPlan,
      packages: [] as PurchasesPackage[],
      isLoading: false,
      purchasePackage: async () => false,
      restorePurchases: async () => false,
      checkSubscription: async () => {},
      isConfigured: false,
    };
  }
  return context;
}

export { PREMIUM_FEATURES };
export type { SubscriptionPlan };
