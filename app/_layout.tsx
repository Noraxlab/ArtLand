import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect, useState, useRef } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { View, Text, Dimensions, Platform } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  withSpring,
  Easing,
  runOnJS,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { queryClient } from "@/lib/query-client";
import { ThemeProvider } from "@/lib/theme";
import { LanguageProvider } from "@/lib/i18n";
import { FavoritesProvider } from "@/lib/favorites";
import { CustomLibraryProvider } from "@/lib/custom-library";
import { SubscriptionProvider } from "@/lib/subscription";
import { ToastProvider } from "@/lib/toast";
import { FontManagerProvider } from "@/lib/font-manager";
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from "@expo-google-fonts/inter";
import { Poppins_300Light, Poppins_400Regular, Poppins_600SemiBold, Poppins_700Bold } from "@expo-google-fonts/poppins";
import { PlayfairDisplay_400Regular, PlayfairDisplay_700Bold } from "@expo-google-fonts/playfair-display";
import { DancingScript_400Regular, DancingScript_700Bold } from "@expo-google-fonts/dancing-script";
import { Oswald_400Regular, Oswald_700Bold } from "@expo-google-fonts/oswald";
import { NotoSansBengali_400Regular, NotoSansBengali_500Medium, NotoSansBengali_600SemiBold, NotoSansBengali_700Bold } from "@expo-google-fonts/noto-sans-bengali";
import { NotoSansDevanagari_400Regular, NotoSansDevanagari_500Medium, NotoSansDevanagari_600SemiBold, NotoSansDevanagari_700Bold } from "@expo-google-fonts/noto-sans-devanagari";
import { verifyAdIntegrity } from "@/lib/adsstore";

SplashScreen.preventAutoHideAsync();

const { width: SW, height: SH } = Dimensions.get("window");

function AnimatedSplashScreen({ onFinish }: { onFinish: () => void }) {
  const logoScale = useSharedValue(0.3);
  const logoOpacity = useSharedValue(0);
  const textOpacity = useSharedValue(0);
  const textTranslateY = useSharedValue(20);
  const containerOpacity = useSharedValue(1);
  const ringScale = useSharedValue(0);
  const ringOpacity = useSharedValue(0);

  useEffect(() => {
    logoOpacity.value = withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) });
    logoScale.value = withSequence(
      withSpring(1.15, { damping: 8, stiffness: 100 }),
      withSpring(1, { damping: 12, stiffness: 120 })
    );

    ringScale.value = withDelay(300, withTiming(2.5, { duration: 800, easing: Easing.out(Easing.cubic) }));
    ringOpacity.value = withDelay(300, withSequence(
      withTiming(0.6, { duration: 400 }),
      withTiming(0, { duration: 400 })
    ));

    textOpacity.value = withDelay(500, withTiming(1, { duration: 500 }));
    textTranslateY.value = withDelay(500, withSpring(0, { damping: 12, stiffness: 100 }));

    containerOpacity.value = withDelay(2200, withTiming(0, { duration: 400 }, () => {
      runOnJS(onFinish)();
    }));

    const fallbackTimer = setTimeout(() => {
      onFinish();
    }, 3500);
    return () => clearTimeout(fallbackTimer);
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ translateY: textTranslateY.value }],
  }));

  const containerStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value,
  }));

  return (
    <Animated.View style={[{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 999 }, containerStyle]}>
      <LinearGradient
        colors={["#0F1729", "#1A2744", "#0D1B2A"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
      >
        <Animated.View
          style={[
            {
              position: "absolute",
              width: 120,
              height: 120,
              borderRadius: 60,
              borderWidth: 2,
              borderColor: "#22D3EE",
            },
            ringStyle,
          ]}
        />

        <Animated.View style={logoStyle}>
          <LinearGradient
            colors={["#0891B2", "#22D3EE", "#06B6D4"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              width: 100,
              height: 100,
              borderRadius: 28,
              justifyContent: "center",
              alignItems: "center",
              shadowColor: "#22D3EE",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.5,
              shadowRadius: 20,
              elevation: 15,
            }}
          >
            <Text style={{ fontSize: 44, fontFamily: "Poppins_700Bold", color: "#FFFFFF", marginTop: -4 }}>
              A
            </Text>
          </LinearGradient>
        </Animated.View>

        <Animated.View style={[{ marginTop: 28, alignItems: "center" }, textStyle]}>
          <Text style={{ fontSize: 28, fontFamily: "Poppins_700Bold", color: "#FFFFFF", letterSpacing: 2 }}>
            ArtLand
          </Text>
          <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.5)", marginTop: 6, letterSpacing: 1 }}>
            Create Beautiful Content
          </Text>
        </Animated.View>
      </LinearGradient>
    </Animated.View>
  );
}

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerBackTitle: "Back" }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="editor" options={{ headerShown: false, presentation: "fullScreenModal" }} />
      <Stack.Screen name="category/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="text-generator" options={{ headerShown: false }} />
      <Stack.Screen name="bio-maker" options={{ headerShown: false }} />
      <Stack.Screen name="landing-bio" options={{ headerShown: false }} />
      <Stack.Screen name="cv-maker" options={{ headerShown: false }} />
      <Stack.Screen name="qr-generator" options={{ headerShown: false }} />
      <Stack.Screen name="qr-scanner" options={{ headerShown: false }} />
      <Stack.Screen name="text-repeater" options={{ headerShown: false }} />
      <Stack.Screen name="paywall" options={{ headerShown: false, presentation: "modal" }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(Platform.OS !== 'web');
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
    Poppins_300Light,
    Poppins_400Regular,
    Poppins_600SemiBold,
    Poppins_700Bold,
    PlayfairDisplay_400Regular,
    PlayfairDisplay_700Bold,
    DancingScript_400Regular,
    DancingScript_700Bold,
    Oswald_400Regular,
    Oswald_700Bold,
    NotoSansBengali_400Regular,
    NotoSansBengali_500Medium,
    NotoSansBengali_600SemiBold,
    NotoSansBengali_700Bold,
    NotoSansDevanagari_400Regular,
    NotoSansDevanagari_500Medium,
    NotoSansDevanagari_600SemiBold,
    NotoSansDevanagari_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
      verifyAdIntegrity();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <KeyboardProvider>
            <ThemeProvider>
              <LanguageProvider>
                <FavoritesProvider>
                  <CustomLibraryProvider>
                    <SubscriptionProvider>
                      <FontManagerProvider>
                        <ToastProvider>
                          <RootLayoutNav />
                          {showSplash && (
                            <AnimatedSplashScreen onFinish={() => setShowSplash(false)} />
                          )}
                        </ToastProvider>
                      </FontManagerProvider>
                    </SubscriptionProvider>
                  </CustomLibraryProvider>
                </FavoritesProvider>
              </LanguageProvider>
            </ThemeProvider>
          </KeyboardProvider>
        </GestureHandlerRootView>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
