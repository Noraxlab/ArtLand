import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet, Text, View, Pressable, Platform, TextInput,
  ScrollView, Animated, Dimensions, Share, Alert,
  Modal, TouchableOpacity, ActivityIndicator, Easing,
  PanResponder, KeyboardAvoidingView, LayoutAnimation,
  UIManager, Switch
} from 'react-native';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import QRCode from 'react-native-qrcode-svg';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import { useTheme } from '@/lib/theme';
import { useLanguage } from '@/lib/i18n';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const QR_SIZE = SCREEN_WIDTH * 0.7;

// Enable layout animations on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type QRPreset = {
  id: string;
  name: string;
  gradientColors: [string, string];
  backgroundColor: string;
  icon: keyof typeof Ionicons.glyphMap;
};

type QRPattern = {
  id: string;
  name: string;
  pattern: 'dots' | 'squares' | 'circles' | 'rounded';
};

const QR_PRESETS: QRPreset[] = [
  { id: '1', name: 'Cosmic', gradientColors: ['#4158D0', '#C850C0'], backgroundColor: '#fff', icon: 'color-palette' },
  { id: '2', name: 'Sunset', gradientColors: ['#FB8B24', '#D90368'], backgroundColor: '#fff', icon: 'sunny' },
  { id: '3', name: 'Ocean', gradientColors: ['#00B4DB', '#0083B0'], backgroundColor: '#fff', icon: 'water' },
  { id: '4', name: 'Forest', gradientColors: ['#11998e', '#38ef7d'], backgroundColor: '#fff', icon: 'leaf' },
  { id: '5', name: 'Royal', gradientColors: ['#8E2DE2', '#4A00E0'], backgroundColor: '#fff', icon: 'crown' },
];

const QR_PATTERNS: QRPattern[] = [
  { id: '1', name: 'Dots', pattern: 'dots' },
  { id: '2', name: 'Squares', pattern: 'squares' },
  { id: '3', name: 'Circles', pattern: 'circles' },
  { id: '4', name: 'Rounded', pattern: 'rounded' },
];

export default function QRGeneratorScreen() {
  const { colors, isDark } = useTheme();
  const { language } = useLanguage();
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const scanLineAnim = useRef(new Animated.Value(0)).current;

  // QR Data States
  const [inputText, setInputText] = useState('');
  const [qrValue, setQrValue] = useState('');
  const [qrError, setQrError] = useState(false);
  const [qrSize, setQrSize] = useState(200);
  const [qrColor, setQrColor] = useState('#000000');
  const [qrBgColor, setQrBgColor] = useState('#ffffff');
  const [selectedPreset, setSelectedPreset] = useState<QRPreset | null>(null);
  const [selectedPattern, setSelectedPattern] = useState<QRPattern | null>(null);
  const [showLogo, setShowLogo] = useState(false);
  const [qrLogo, setQrLogo] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [qrMargin, setQrMargin] = useState(10);
  const [qrCornerRadius, setQrCornerRadius] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [recentQRs, setRecentQRs] = useState<string[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [errorCorrection, setErrorCorrection] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [isGlowing, setIsGlowing] = useState(false);

  // Modal States
  const [showPresetModal, setShowPresetModal] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  // Refs
  const qrRef = useRef<any>(null);
  const scrollViewRef = useRef<ScrollView>(null);

  // Pan responder for QR code interaction
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        Animated.spring(scaleAnim, {
          toValue: 1.02,
          useNativeDriver: true,
          friction: 3,
        }).start();
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      },
      onPanResponderRelease: () => {
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          friction: 3,
        }).start();
      },
    })
  ).current;

  // Initialize animations
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();

    // Start scan line animation
    startScanLineAnimation();
  }, []);

  const startScanLineAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineAnim, {
          toValue: 1,
          duration: 2000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(scanLineAnim, {
          toValue: 0,
          duration: 2000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const generateQR = async () => {
    if (!inputText.trim()) {
      Alert.alert(
        language === 'en' ? 'Empty Input' : 'খালি ইনপুট',
        language === 'en' ? 'Please enter text or URL to generate QR code' : 'QR কোড তৈরি করতে টেক্সট বা URL লিখুন'
      );
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setIsGenerating(true);
    setQrError(false);

    // Animate generation
    Animated.sequence([
      Animated.timing(pulseAnim, {
        toValue: 0.8,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    setTimeout(() => {
      setQrValue(inputText);
      setIsGenerating(false);
      setRecentQRs(prev => [inputText, ...prev.slice(0, 4)]);
      
      // Layout animation for new content
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }, 800);
  };

  const saveToGallery = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant permission to save to gallery');
        return;
      }

      // Get QR code as base64
      qrRef.current?.toDataURL(async (data: string) => {
        const fileUri = FileSystem.documentDirectory + `qr_${Date.now()}.png`;
        await FileSystem.writeAsStringAsync(fileUri, data, {
          encoding: FileSystem.EncodingType.Base64,
        });

        const asset = await MediaLibrary.createAssetAsync(fileUri);
        await MediaLibrary.createAlbumAsync('QR Codes', asset, false);

        Alert.alert(
          language === 'en' ? 'Saved!' : 'সংরক্ষিত!',
          language === 'en' ? 'QR code saved to gallery' : 'QR কোড গ্যালারিতে সংরক্ষিত হয়েছে'
        );
        
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to save QR code');
    }
  };

  const shareQR = async () => {
    try {
      qrRef.current?.toDataURL(async (data: string) => {
        const fileUri = FileSystem.cacheDirectory + 'qr_code.png';
        await FileSystem.writeAsStringAsync(fileUri, data, {
          encoding: FileSystem.EncodingType.Base64,
        });

        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri, {
            mimeType: 'image/png',
            dialogTitle: 'Share QR Code',
            UTI: 'public.png',
          });
        }
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to share QR code');
    }
  };

  const copyToClipboard = async () => {
    await Clipboard.setStringAsync(qrValue);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    Alert.alert(
      language === 'en' ? 'Copied!' : 'কপি করা হয়েছে!',
      language === 'en' ? 'QR data copied to clipboard' : 'QR ডেটা ক্লিপবোর্ডে কপি করা হয়েছে'
    );
  };

  const clearInput = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setInputText('');
    setQrValue('');
  };

  const applyPreset = (preset: QRPreset) => {
    setSelectedPreset(preset);
    setQrColor(preset.gradientColors[0]);
    setShowPresetModal(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Animate color change
    Animated.sequence([
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(rotateAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const getInputPlaceholder = () => {
    if (language === 'en') return 'Enter text, URL, or any data...';
    if (language === 'bn') return 'টেক্সট, URL বা যেকোনো ডেটা লিখুন...';
    return 'टेक्स्ट, URL या कोई डेटा दर्ज करें...';
  };

  const scanLineTranslateY = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-50, 200],
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={isDark ? ['#1a1a2e', '#16213e'] : ['#f5f7fa', '#e9eef5']}
        style={StyleSheet.absoluteFill}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={insets.top + 50}
      >
        <Animated.View 
          style={[
            styles.header,
            { 
              paddingTop: insets.top + webTopInset,
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <Pressable 
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.back();
            }} 
            style={({ pressed }) => [
              styles.backBtn,
              pressed && styles.btnPressed
            ]}
          >
            <BlurView intensity={80} style={styles.backBtnBlur} tint={isDark ? 'dark' : 'light'}>
              <Ionicons name="arrow-back" size={22} color={colors.text} />
            </BlurView>
          </Pressable>
          
          <Text style={[styles.title, { color: colors.text }]}>
            QR Code Generator
          </Text>
          
          <Pressable 
            onPress={() => setShowSettings(true)}
            style={({ pressed }) => [
              styles.settingsBtn,
              pressed && styles.btnPressed
            ]}
          >
            <BlurView intensity={80} style={styles.backBtnBlur} tint={isDark ? 'dark' : 'light'}>
              <Ionicons name="settings-outline" size={22} color={colors.text} />
            </BlurView>
          </Pressable>
        </Animated.View>

        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: insets.bottom + 40 }
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* QR Code Display */}
          <Animated.View 
            {...panResponder.panHandlers}
            style={[
              styles.qrContainer,
              {
                opacity: fadeAnim,
                transform: [
                  { scale: scaleAnim },
                  { rotate: rotateAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', '360deg']
                  })}
                ]
              }
            ]}
          >
            <BlurView intensity={20} style={styles.qrWrapper} tint={isDark ? 'dark' : 'light'}>
              {isGenerating ? (
                <View style={styles.generatingContainer}>
                  <ActivityIndicator size="large" color={colors.primary} />
                  <Text style={[styles.generatingText, { color: colors.textSecondary }]}>
                    {language === 'en' ? 'Generating...' : 'তৈরি হচ্ছে...'}
                  </Text>
                </View>
              ) : qrValue ? (
                <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                  <QRCode
                    value={qrValue}
                    size={QR_SIZE}
                    color={qrColor}
                    backgroundColor={qrBgColor}
                    logo={qrLogo ? { uri: qrLogo } : undefined}
                    logoSize={40}
                    logoMargin={5}
                    logoBorderRadius={10}
                    quietZone={qrMargin}
                    ecl={errorCorrection}
                    getRef={qrRef}
                  />
                  
                  {/* Scan Line Animation */}
                  <Animated.View 
                    style={[
                      styles.scanLine,
                      {
                        transform: [{ translateY: scanLineTranslateY }],
                        backgroundColor: colors.primary
                      }
                    ]}
                  />
                </Animated.View>
              ) : (
                <View style={styles.placeholderQR}>
                  <FontAwesome5 name="qrcode" size={60} color={colors.textTertiary} />
                  <Text style={[styles.placeholderText, { color: colors.textTertiary }]}>
                    {language === 'en' ? 'Your QR code will appear here' : 'আপনার QR কোড এখানে দেখাবে'}
                  </Text>
                </View>
              )}
            </BlurView>
          </Animated.View>

          {/* Input Section */}
          <Animated.View 
            style={[
              styles.inputSection,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <View style={[styles.inputWrapper, { backgroundColor: colors.card }]}>
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder={getInputPlaceholder()}
                placeholderTextColor={colors.textTertiary}
                value={inputText}
                onChangeText={setInputText}
                multiline
                maxLength={500}
              />
              
              {inputText.length > 0 && (
                <TouchableOpacity onPress={clearInput} style={styles.clearBtn}>
                  <Ionicons name="close-circle" size={20} color={colors.textTertiary} />
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.actionButtons}>
              <TouchableOpacity
                onPress={generateQR}
                style={[styles.generateBtn, { backgroundColor: colors.primary }]}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={[colors.primary, colors.primary + 'dd']}
                  style={styles.gradientBtn}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Ionicons name="flash" size={20} color="#fff" />
                  <Text style={styles.generateBtnText}>
                    {language === 'en' ? 'Generate QR' : 'QR তৈরি করুন'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => Clipboard.getStringAsync().then(setInputText)}
                style={[styles.pasteBtn, { borderColor: colors.cardBorder }]}
              >
                <Ionicons name="clipboard-outline" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Quick Actions */}
            {qrValue && (
              <Animated.View style={styles.quickActions}>
                <TouchableOpacity
                  onPress={copyToClipboard}
                  style={[styles.quickAction, { backgroundColor: colors.card }]}
                >
                  <Ionicons name="copy-outline" size={22} color={colors.textSecondary} />
                  <Text style={[styles.quickActionText, { color: colors.textSecondary }]}>Copy</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={shareQR}
                  style={[styles.quickAction, { backgroundColor: colors.card }]}
                >
                  <Ionicons name="share-outline" size={22} color={colors.textSecondary} />
                  <Text style={[styles.quickActionText, { color: colors.textSecondary }]}>Share</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={saveToGallery}
                  style={[styles.quickAction, { backgroundColor: colors.card }]}
                >
                  <Ionicons name="download-outline" size={22} color={colors.textSecondary} />
                  <Text style={[styles.quickActionText, { color: colors.textSecondary }]}>Save</Text>
                </TouchableOpacity>
              </Animated.View>
            )}

            {/* Presets Section */}
            <View style={styles.presetsSection}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Quick Presets
                </Text>
                <TouchableOpacity onPress={() => setShowPresetModal(true)}>
                  <Text style={[styles.seeAllText, { color: colors.primary }]}>See All</Text>
                </TouchableOpacity>
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {QR_PRESETS.map((preset, index) => (
                  <TouchableOpacity
                    key={preset.id}
                    onPress={() => applyPreset(preset)}
                    style={[styles.presetItem, { marginLeft: index === 0 ? 0 : 12 }]}
                  >
                    <LinearGradient
                      colors={preset.gradientColors}
                      style={styles.presetGradient}
                    >
                      <Ionicons name={preset.icon} size={24} color="#fff" />
                    </LinearGradient>
                    <Text style={[styles.presetName, { color: colors.textSecondary }]}>
                      {preset.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Advanced Options */}
            <TouchableOpacity
              onPress={() => {
                LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                setShowAdvanced(!showAdvanced);
              }}
              style={[styles.advancedToggle, { backgroundColor: colors.card }]}
            >
              <Text style={[styles.advancedToggleText, { color: colors.text }]}>
                Advanced Options
              </Text>
              <Ionicons 
                name={showAdvanced ? 'chevron-up' : 'chevron-down'} 
                size={20} 
                color={colors.textSecondary}
              />
            </TouchableOpacity>

            {showAdvanced && (
              <Animated.View style={[styles.advancedOptions, { backgroundColor: colors.card }]}>
                {/* Color Picker */}
                <View style={styles.optionRow}>
                  <Text style={[styles.optionLabel, { color: colors.textSecondary }]}>
                    QR Color
                  </Text>
                  <TouchableOpacity
                    onPress={() => setShowColorPicker(true)}
                    style={[styles.colorPreview, { backgroundColor: qrColor }]}
                  />
                </View>

                {/* Background Color */}
                <View style={styles.optionRow}>
                  <Text style={[styles.optionLabel, { color: colors.textSecondary }]}>
                    Background
                  </Text>
                  <TouchableOpacity
                    onPress={() => {/* Open bg color picker */}}
                    style={[styles.colorPreview, { backgroundColor: qrBgColor }]}
                  />
                </View>

                {/* Error Correction */}
                <View style={styles.optionRow}>
                  <Text style={[styles.optionLabel, { color: colors.textSecondary }]}>
                    Error Correction
                  </Text>
                  <View style={styles.errorCorrectionBtns}>
                    {['L', 'M', 'Q', 'H'].map((level) => (
                      <TouchableOpacity
                        key={level}
                        onPress={() => setErrorCorrection(level as any)}
                        style={[
                          styles.errorBtn,
                          {
                            backgroundColor: errorCorrection === level ? colors.primary : colors.background,
                          }
                        ]}
                      >
                        <Text style={[
                          styles.errorBtnText,
                          { color: errorCorrection === level ? '#fff' : colors.textSecondary }
                        ]}>
                          {level}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Margin Slider */}
                <View style={styles.optionRow}>
                  <Text style={[styles.optionLabel, { color: colors.textSecondary }]}>
                    Margin: {qrMargin}
                  </Text>
                  <View style={styles.sliderContainer}>
                    <TouchableOpacity
                      onPress={() => setQrMargin(Math.max(0, qrMargin - 5))}
                      style={styles.sliderBtn}
                    >
                      <Ionicons name="remove" size={20} color={colors.text} />
                    </TouchableOpacity>
                    <View style={styles.sliderValue}>
                      <Text style={{ color: colors.text }}>{qrMargin}</Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => setQrMargin(Math.min(50, qrMargin + 5))}
                      style={styles.sliderBtn}
                    >
                      <Ionicons name="add" size={20} color={colors.text} />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Logo Toggle */}
                <View style={styles.optionRow}>
                  <Text style={[styles.optionLabel, { color: colors.textSecondary }]}>
                    Add Logo
                  </Text>
                  <Switch
                    value={showLogo}
                    onValueChange={setShowLogo}
                    trackColor={{ false: '#767577', true: colors.primary }}
                  />
                </View>

                {/* Glow Effect */}
                <View style={styles.optionRow}>
                  <Text style={[styles.optionLabel, { color: colors.textSecondary }]}>
                    Glow Effect
                  </Text>
                  <Switch
                    value={isGlowing}
                    onValueChange={setIsGlowing}
                    trackColor={{ false: '#767577', true: colors.primary }}
                  />
                </View>
              </Animated.View>
            )}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Presets Modal */}
      <Modal
        visible={showPresetModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPresetModal(false)}
      >
        <BlurView intensity={90} style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Choose Preset
              </Text>
              <TouchableOpacity onPress={() => setShowPresetModal(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView>
              <View style={styles.presetsGrid}>
                {QR_PRESETS.map((preset) => (
                  <TouchableOpacity
                    key={preset.id}
                    onPress={() => applyPreset(preset)}
                    style={styles.gridItem}
                  >
                    <LinearGradient
                      colors={preset.gradientColors}
                      style={styles.gridGradient}
                    >
                      <Ionicons name={preset.icon} size={32} color="#fff" />
                    </LinearGradient>
                    <Text style={[styles.gridName, { color: colors.text }]}>
                      {preset.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        </BlurView>
      </Modal>

      {/* Settings Modal */}
      <Modal
        visible={showSettings}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSettings(false)}
      >
        <BlurView intensity={90} style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Settings
              </Text>
              <TouchableOpacity onPress={() => setShowSettings(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView>
              <View style={styles.settingsList}>
                <TouchableOpacity style={styles.settingItem}>
                  <Ionicons name="color-palette-outline" size={24} color={colors.text} />
                  <Text style={[styles.settingText, { color: colors.text }]}>Theme</Text>
                  <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
                </TouchableOpacity>

                <TouchableOpacity style={styles.settingItem}>
                  <Ionicons name="language-outline" size={24} color={colors.text} />
                  <Text style={[styles.settingText, { color: colors.text }]}>Language</Text>
                  <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
                </TouchableOpacity>

                <TouchableOpacity style={styles.settingItem}>
                  <Ionicons name="save-outline" size={24} color={colors.text} />
                  <Text style={[styles.settingText, { color: colors.text }]}>Save History</Text>
                  <Switch value={true} onValueChange={() => {}} />
                </TouchableOpacity>

                <TouchableOpacity style={styles.settingItem}>
                  <Ionicons name="vibration-outline" size={24} color={colors.text} />
                  <Text style={[styles.settingText, { color: colors.text }]}>Haptics</Text>
                  <Switch value={true} onValueChange={() => {}} />
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </BlurView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
  },
  backBtnBlur: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
  },
  btnPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.95 }],
  },
  title: {
    fontSize: 20,
    fontFamily: 'Poppins_700Bold',
  },
  content: {
    paddingHorizontal: 20,
  },
  qrContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
  },
  qrWrapper: {
    padding: 20,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  generatingContainer: {
    width: QR_SIZE,
    height: QR_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  generatingText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  placeholderQR: {
    width: QR_SIZE,
    height: QR_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
  },
  placeholderText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  scanLine: {
    position: 'absolute',
    width: '100%',
    height: 2,
    opacity: 0.5,
  },
  inputSection: {
    gap: 16,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingHorizontal: 16,
    minHeight: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    paddingVertical: 12,
    textAlignVertical: 'top',
  },
  clearBtn: {
    padding: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  generateBtn: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  gradientBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  generateBtnText: {
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
    color: '#fff',
  },
  pasteBtn: {
    width: 56,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 4,
  },
  quickActionText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  presetsSection: {
    marginTop: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
  },
  seeAllText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  presetItem: {
    alignItems: 'center',
    gap: 8,
  },
  presetGradient: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetName: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  advancedToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
  },
  advancedToggleText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  advancedOptions: {
    padding: 16,
    borderRadius: 12,
    gap: 16,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionLabel: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  colorPreview: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  errorCorrectionBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  errorBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBtnText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sliderBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderValue: {
    minWidth: 40,
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: 'Poppins_700Bold',
  },
  presetsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  gridItem: {
    width: (SCREEN_WIDTH - 72) / 2,
    alignItems: 'center',
    gap: 8,
  },
  gridGradient: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridName: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  settingsList: {
    gap: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 12,
  },
  settingText: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
  },
});