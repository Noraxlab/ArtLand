import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import { Platform, Alert, Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { adUnits, verifyAdIntegrity } from './adsstore';
import type { AdPlacement } from './adsstore';

const EXPECTED_PACKAGE_NAME = 'com.artland.app';
const SECURITY_STATUS_KEY = '@artland_security_status';
const AD_INTEGRITY_HASH = 'sc_ad_integrity_v1_2026';

export interface RootStatus {
  isRooted: boolean;
  threats: string[];
}

export interface AppIntegrityResult {
  isIntact: boolean;
  issues: string[];
}

export interface SSLPinningConfig {
  pins: { host: string; sha256: string[] }[];
  enabled: boolean;
}

export interface AdIntegrityResult {
  isTampered: boolean;
  reason: string;
}

export interface PlayIntegrityResult {
  valid: boolean;
  token: string | null;
}

export interface SecurityStatus {
  rootStatus: RootStatus;
  appIntegrity: AppIntegrityResult;
  adIntegrity: AdIntegrityResult;
  overallSafe: boolean;
  checkedAt: number;
}

const SAFE_ROOT_STATUS: RootStatus = { isRooted: false, threats: [] };
const SAFE_APP_INTEGRITY: AppIntegrityResult = { isIntact: true, issues: [] };
const SAFE_AD_INTEGRITY: AdIntegrityResult = { isTampered: false, reason: '' };

const DEFAULT_SECURITY_STATUS: SecurityStatus = {
  rootStatus: SAFE_ROOT_STATUS,
  appIntegrity: SAFE_APP_INTEGRITY,
  adIntegrity: SAFE_AD_INTEGRITY,
  overallSafe: true,
  checkedAt: Date.now(),
};

async function tryNativeRootCheck(): Promise<RootStatus | null> {
  try {
    const JailMonkey = require('jail-monkey');
    if (JailMonkey) {
      const isRooted = typeof JailMonkey.isJailBroken === 'function'
        ? JailMonkey.isJailBroken()
        : typeof JailMonkey.default?.isJailBroken === 'function'
        ? JailMonkey.default.isJailBroken()
        : false;

      if (isRooted) {
        const threats: string[] = ['native_root_detected'];
        if (typeof JailMonkey.canMockLocation === 'function' && JailMonkey.canMockLocation()) {
          threats.push('mock_location_enabled');
        }
        if (typeof JailMonkey.isOnExternalStorage === 'function' && JailMonkey.isOnExternalStorage()) {
          threats.push('external_storage_install');
        }
        if (typeof JailMonkey.isDebugged === 'function' && JailMonkey.isDebugged()) {
          threats.push('debugger_attached');
        }
        return { isRooted: true, threats };
      }
      return { isRooted: false, threats: [] };
    }
  } catch {
  }
  return null;
}

async function checkAndroidRoot(): Promise<RootStatus> {
  const nativeResult = await tryNativeRootCheck();
  if (nativeResult) return nativeResult;

  const threats: string[] = [];
  try {
    const Constants = require('expo-constants').default;
    if (Constants?.isDevice === false) {
      threats.push('emulator_detected');
    }
  } catch {}

  return { isRooted: threats.length > 0, threats };
}

async function checkIOSJailbreak(): Promise<RootStatus> {
  const nativeResult = await tryNativeRootCheck();
  if (nativeResult) return nativeResult;

  const threats: string[] = [];
  try {
    const Constants = require('expo-constants').default;
    if (Constants?.isDevice === false) {
      threats.push('simulator_detected');
    }
  } catch {}

  return { isRooted: threats.length > 0, threats };
}

export async function checkRootStatus(): Promise<RootStatus> {
  if (__DEV__) {
    return SAFE_ROOT_STATUS;
  }

  try {
    if (Platform.OS === 'android') {
      return await checkAndroidRoot();
    }
    if (Platform.OS === 'ios') {
      return await checkIOSJailbreak();
    }
    return SAFE_ROOT_STATUS;
  } catch {
    return SAFE_ROOT_STATUS;
  }
}

export async function checkAppIntegrity(): Promise<AppIntegrityResult> {
  if (__DEV__) {
    return SAFE_APP_INTEGRITY;
  }

  const issues: string[] = [];

  try {
    if (Platform.OS === 'android' || Platform.OS === 'ios') {
      try {
        const Constants = require('expo-constants').default;
        const appConfig = Constants?.expoConfig;

        if (appConfig) {
          const bundleId = Platform.OS === 'ios'
            ? appConfig.ios?.bundleIdentifier
            : appConfig.android?.package;

          if (bundleId && bundleId !== EXPECTED_PACKAGE_NAME) {
            issues.push(`package_mismatch:expected=${EXPECTED_PACKAGE_NAME},got=${bundleId}`);
          }
        }
      } catch {
        issues.push('config_unavailable:expo-constants not accessible');
      }

      try {
        const Constants = require('expo-constants').default;
        if (Constants?.debugMode === true) {
          issues.push('debug_mode:app is running in debug mode');
        }

        if (Constants?.isDevice === false) {
          issues.push('emulator_detected:app is running on emulator');
        }
      } catch {
        // Cannot check debug mode
      }

      try {
        const DevSettings = require('react-native').DevSettings;
        if (DevSettings) {
          issues.push('dev_settings_available:DevSettings module accessible in production');
        }
      } catch {
        // Expected in production
      }
    }
  } catch {
    issues.push('integrity_check_error:unexpected error during checks');
  }

  return {
    isIntact: issues.length === 0,
    issues,
  };
}

export function getSSLPinningConfig(): SSLPinningConfig {
  if (__DEV__) {
    return { pins: [], enabled: false };
  }

  return {
    enabled: true,
    pins: [
      {
        host: 'api.artland.com',
        sha256: [
          'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
          'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB=',
        ],
      },
      {
        host: '*.artland.com',
        sha256: [
          'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
          'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB=',
        ],
      },
    ],
  };
}

export async function pinnedFetch(
  url: string,
  options?: RequestInit
): Promise<Response> {
  const config = getSSLPinningConfig();

  if (!config.enabled) {
    return fetch(url, options);
  }

  try {
    const urlObj = new URL(url);
    const matchingPin = config.pins.find(
      (pin) =>
        pin.host === urlObj.hostname ||
        (pin.host.startsWith('*.') && urlObj.hostname.endsWith(pin.host.slice(1)))
    );

    if (!matchingPin) {
      return fetch(url, options);
    }

    try {
      const { TrustKit } = require('react-native-ssl-pinning');
      if (TrustKit && typeof TrustKit.fetch === 'function') {
        return await TrustKit.fetch(url, {
          ...options,
          sslPinning: {
            certs: matchingPin.sha256,
          },
        });
      }
    } catch {}

    return fetch(url, options);
  } catch (error) {
    throw error;
  }
}

export async function checkAdIntegrity(): Promise<AdIntegrityResult> {
  if (__DEV__) {
    return SAFE_AD_INTEGRITY;
  }

  try {
    const storedIntegrity = await verifyAdIntegrity();
    if (!storedIntegrity) {
      return {
        isTampered: true,
        reason: 'ad_integrity_hash_mismatch:stored integrity hash does not match expected value',
      };
    }

    const expectedPlacements: AdPlacement[] = [
      'app_open', 'banner_home', 'banner_create', 'banner_editor',
      'interstitial_save', 'interstitial_share',
      'rewarded_premium_font', 'rewarded_premium_template',
      'native_category', 'native_feed',
    ];

    for (const placement of expectedPlacements) {
      const unit = adUnits[placement];
      if (!unit) {
        return {
          isTampered: true,
          reason: `missing_ad_unit:${placement} is not configured`,
        };
      }
      if (unit.placement !== placement) {
        return {
          isTampered: true,
          reason: `ad_placement_mismatch:${placement} has mismatched placement field`,
        };
      }
    }

    try {
      const Constants = require('expo-constants').default;
      if (Constants?.debugMode === true) {
        return {
          isTampered: true,
          reason: 'debug_mode:production build running in debug environment',
        };
      }
    } catch {
      // Cannot verify debug status
    }

    return SAFE_AD_INTEGRITY;
  } catch {
    return SAFE_AD_INTEGRITY;
  }
}

export async function requestIntegrityToken(): Promise<PlayIntegrityResult> {
  if (__DEV__) {
    return { valid: true, token: 'dev-mode-token' };
  }

  if (Platform.OS !== 'android') {
    return { valid: true, token: null };
  }

  try {
    const PlayIntegrity = require('@react-native-google-play-integrity');
    if (PlayIntegrity && typeof PlayIntegrity.requestIntegrityToken === 'function') {
      const token = await PlayIntegrity.requestIntegrityToken({
        cloudProjectNumber: '',
      });
      return { valid: true, token };
    }
  } catch {
    // Play Integrity module not available
  }

  try {
    const IntegrityModule = require('expo-modules-core').NativeModulesProxy?.PlayIntegrity;
    if (IntegrityModule && typeof IntegrityModule.requestToken === 'function') {
      const token = await IntegrityModule.requestToken();
      return { valid: true, token };
    }
  } catch {
    // Expo Play Integrity module not available
  }

  return { valid: false, token: null };
}

interface SecurityContextValue {
  status: SecurityStatus;
  isChecking: boolean;
  recheckSecurity: () => Promise<void>;
}

const SecurityContext = createContext<SecurityContextValue>({
  status: DEFAULT_SECURITY_STATUS,
  isChecking: false,
  recheckSecurity: async () => {},
});

export function useSecurityStatus(): SecurityContextValue {
  return useContext(SecurityContext);
}

interface SecurityProviderProps {
  children: ReactNode;
}

export function SecurityProvider({ children }: SecurityProviderProps) {
  const [status, setStatus] = useState<SecurityStatus>(DEFAULT_SECURITY_STATUS);
  const [isChecking, setIsChecking] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [warningMessage, setWarningMessage] = useState('');

  const runSecurityChecks = useCallback(async () => {
    if (__DEV__) {
      setStatus(DEFAULT_SECURITY_STATUS);
      return;
    }

    setIsChecking(true);
    try {
      const [rootResult, integrityResult, adResult] = await Promise.all([
        checkRootStatus(),
        checkAppIntegrity(),
        checkAdIntegrity(),
      ]);

      const overallSafe =
        !rootResult.isRooted &&
        integrityResult.isIntact &&
        !adResult.isTampered;

      const newStatus: SecurityStatus = {
        rootStatus: rootResult,
        appIntegrity: integrityResult,
        adIntegrity: adResult,
        overallSafe,
        checkedAt: Date.now(),
      };

      setStatus(newStatus);

      await AsyncStorage.setItem(SECURITY_STATUS_KEY, JSON.stringify(newStatus));

      if (!overallSafe) {
        const messages: string[] = [];
        if (rootResult.isRooted) {
          messages.push('This device appears to be rooted/jailbroken.');
        }
        if (!integrityResult.isIntact) {
          messages.push('App integrity check failed.');
        }
        if (adResult.isTampered) {
          messages.push('Ad system tampering detected.');
        }
        setWarningMessage(messages.join('\n'));
        setShowWarning(true);
      }
    } catch {
      // Security check failed, assume safe
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    runSecurityChecks();
  }, [runSecurityChecks]);

  const contextValue = useMemo(
    () => ({
      status,
      isChecking,
      recheckSecurity: runSecurityChecks,
    }),
    [status, isChecking, runSecurityChecks]
  );

  return React.createElement(
    SecurityContext.Provider,
    { value: contextValue },
    children,
    React.createElement(
      Modal,
      {
        visible: showWarning,
        transparent: true,
        animationType: 'fade',
      },
      React.createElement(
        View,
        { style: styles.modalOverlay },
        React.createElement(
          View,
          { style: styles.modalContent },
          React.createElement(
            Text,
            { style: styles.modalTitle },
            '⚠️ Security Warning'
          ),
          React.createElement(
            Text,
            { style: styles.modalText },
            warningMessage
          ),
          React.createElement(
            Text,
            { style: styles.modalSubtext },
            'Some features may be restricted for security reasons.'
          ),
          React.createElement(
            TouchableOpacity,
            {
              style: styles.modalButton,
              onPress: () => setShowWarning(false),
            },
            React.createElement(
              Text,
              { style: styles.modalButtonText },
              'I Understand'
            )
          )
        )
      )
    )
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    borderWidth: 1,
    borderColor: '#e74c3c',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#e74c3c',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalText: {
    fontSize: 14,
    color: '#ffffff',
    marginBottom: 8,
    lineHeight: 20,
    textAlign: 'center',
  },
  modalSubtext: {
    fontSize: 12,
    color: '#999999',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalButton: {
    backgroundColor: '#e74c3c',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
