import React, { createContext, useContext, useState, useCallback, useMemo, useEffect, ReactNode } from 'react';
import { View, Text, StyleSheet, Dimensions, Platform } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring, runOnJS } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/lib/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_DURATION = 2500;
const TOAST_HEIGHT = 56;
const TOAST_GAP = 8;

const TOAST_COLORS_LIGHT: Record<ToastType, string> = {
  success: '#10B981',
  error: '#EF4444',
  info: '#0891B2',
  warning: '#F59E0B',
};

const TOAST_COLORS_DARK: Record<ToastType, string> = {
  success: '#34D399',
  error: '#F87171',
  info: '#22D3EE',
  warning: '#FBBF24',
};

const TOAST_ICONS: Record<ToastType, keyof typeof Ionicons.glyphMap> = {
  success: 'checkmark-circle',
  error: 'close-circle',
  info: 'information-circle',
  warning: 'warning',
};

function ToastItemComponent({ toast, index, onDismiss, isDark }: {
  toast: ToastItem;
  index: number;
  onDismiss: (id: number) => void;
  isDark: boolean;
}) {
  const translateY = useSharedValue(-100);
  const opacity = useSharedValue(0);

  const color = isDark ? TOAST_COLORS_DARK[toast.type] : TOAST_COLORS_LIGHT[toast.type];
  const bgColor = isDark ? 'rgba(26, 29, 39, 0.95)' : 'rgba(255, 255, 255, 0.95)';
  const textColor = isDark ? '#F1F5F9' : '#1A1D23';

  useEffect(() => {
    translateY.value = withSpring(0, { damping: 15, stiffness: 120 });
    opacity.value = withTiming(1, { duration: 250 });

    const timeout = setTimeout(() => {
      translateY.value = withTiming(-100, { duration: 300 });
      opacity.value = withTiming(0, { duration: 300 }, (finished) => {
        if (finished) {
          runOnJS(onDismiss)(toast.id);
        }
      });
    }, TOAST_DURATION);

    return () => clearTimeout(timeout);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  const topOffset = index * (TOAST_HEIGHT + TOAST_GAP);

  return (
    <Animated.View
      style={[
        styles.toastContainer,
        {
          top: topOffset,
          backgroundColor: bgColor,
        },
        Platform.select({
          ios: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.15,
            shadowRadius: 12,
          },
          android: {
            elevation: 8,
          },
          web: {
            boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.15)',
          },
        }),
        animatedStyle,
      ]}
    >
      <View style={[styles.accentBar, { backgroundColor: color }]} />
      <Ionicons name={TOAST_ICONS[toast.type]} size={22} color={color} />
      <Text
        style={[styles.messageText, { color: textColor }]}
        numberOfLines={2}
      >
        {toast.message}
      </Text>
    </Animated.View>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toasts.length > 0 && (
        <View
          style={[
            styles.toastWrapper,
            { top: insets.top + (Platform.OS === 'web' ? 67 : 0) + 8 },
          ]}
          pointerEvents="none"
        >
          {toasts.map((toast, index) => (
            <ToastItemComponent
              key={toast.id}
              toast={toast}
              index={index}
              onDismiss={dismissToast}
              isDark={isDark}
            />
          ))}
        </View>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

const styles = StyleSheet.create({
  toastWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 9999,
  },
  toastContainer: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: SCREEN_WIDTH * 0.9,
    width: SCREEN_WIDTH * 0.9,
    borderRadius: 14,
    padding: 14,
    gap: 10,
    overflow: 'hidden',
  },
  accentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
  },
  messageText: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    lineHeight: 20,
  },
});
