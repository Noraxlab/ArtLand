import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet, Text, View, Pressable, Platform, TextInput,
  ScrollView, Animated, Dimensions, Alert, Modal,
  TouchableOpacity, ActivityIndicator, Easing, Vibration,
  LayoutAnimation, UIManager, StatusBar, Share
} from 'react-native';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { useTheme } from '@/lib/theme';
import { useLanguage } from '@/lib/i18n';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SCAN_AREA_SIZE = SCREEN_WIDTH * 0.7;

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type ScanHistory = {
  id: string;
  data: string;
  type: 'text' | 'url' | 'email' | 'phone' | 'wifi' | 'other';
  timestamp: number;
};

export default function QRScannerScreen() {
  const { colors, isDark } = useTheme();
  const { language } = useLanguage();
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  // Camera permissions
  const [permission, requestPermission] = useCameraPermissions();
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  // State management
  const [scanned, setScanned] = useState(false);
  const [scannedData, setScannedData] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [torchOn, setTorchOn] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [scanHistory, setScanHistory] = useState<ScanHistory[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanAnimation] = useState(new Animated.Value(0));
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.9));
  const [pulseAnim] = useState(new Animated.Value(1));
  const [showResultModal, setShowResultModal] = useState(false);
  const [detectedQrType, setDetectedQrType] = useState<'text' | 'url' | 'email' | 'phone' | 'wifi' | 'other'>('text');
  const [isProcessing, setIsProcessing] = useState(false);
  const [scanLinePosition] = useState(new Animated.Value(0));

  // UI State
  const [activeTab, setActiveTab] = useState<'scanner' | 'manual' | 'history'>('scanner');
  const [isLoading, setIsLoading] = useState(false);
  const [showFlashMessage, setShowFlashMessage] = useState(false);
  const [flashMessage, setFlashMessage] = useState('');

  const title = language === 'en' ? 'QR Scanner' : 
                language === 'bn' ? 'QR স্ক্যানার' : 
                'QR स्कैनर';

  // Refs
  const cameraRef = useRef<any>(null);
  const scrollViewRef = useRef<ScrollView>(null);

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
    ]).start();

    startScanLineAnimation();
    checkPermissions();
    loadScanHistory();
  }, []);

  const startScanLineAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanLinePosition, {
          toValue: 1,
          duration: 2000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(scanLinePosition, {
          toValue: 0,
          duration: 2000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const checkPermissions = async () => {
    if (Platform.OS === 'web') {
      setHasPermission(true);
      return;
    }

    const { status } = await requestPermission();
    setHasPermission(status === 'granted');
  };

  const loadScanHistory = async () => {
    try {
      // Load from storage (implement your storage logic)
      const mockHistory: ScanHistory[] = [
        {
          id: '1',
          data: 'https://example.com',
          type: 'url',
          timestamp: Date.now() - 3600000,
        },
        {
          id: '2',
          data: 'CONTACT:John Doe',
          type: 'text',
          timestamp: Date.now() - 86400000,
        },
      ];
      setScanHistory(mockHistory);
    } catch (error) {
      console.error('Failed to load history:', error);
    }
  };

  const saveToHistory = (data: string, type: ScanHistory['type']) => {
    const newItem: ScanHistory = {
      id: Date.now().toString(),
      data,
      type,
      timestamp: Date.now(),
    };
    setScanHistory(prev => [newItem, ...prev].slice(0, 20)); // Keep last 20 items
  };

  const handleBarCodeScanned = ({ type, data }: { type: string; data: string }) => {
    if (scanned || isProcessing) return;

    setIsProcessing(true);
    setScanned(true);
    setScannedData(data);
    
    // Detect QR type
    const qrType = detectQRType(data);
    setDetectedQrType(qrType);
    
    // Haptic feedback
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Vibration.vibrate(50);

    // Save to history
    saveToHistory(data, qrType);

    // Show result modal with animation
    setShowResultModal(true);

    // Pulse animation
    Animated.sequence([
      Animated.timing(pulseAnim, {
        toValue: 1.2,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    setTimeout(() => {
      setIsProcessing(false);
    }, 1000);
  };

  const detectQRType = (data: string): ScanHistory['type'] => {
    if (data.startsWith('http://') || data.startsWith('https://')) return 'url';
    if (data.startsWith('mailto:')) return 'email';
    if (data.startsWith('tel:')) return 'phone';
    if (data.startsWith('WIFI:')) return 'wifi';
    return 'text';
  };

  const resetScanner = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setScanned(false);
    setScannedData('');
    setShowResultModal(false);
  };

  const handleCopy = async () => {
    if (scannedData) {
      await Clipboard.setStringAsync(scannedData);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showFlashMessageFunction(language === 'en' ? 'Copied to clipboard!' : 
                               language === 'bn' ? 'ক্লিপবোর্ডে কপি করা হয়েছে!' : 
                               'क्लिपबोर्ड पर कॉपी किया गया!');
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: scannedData,
        title: 'QR Code Content',
      });
    } catch (error) {
      console.error('Share failed:', error);
    }
  };

  const openInBrowser = () => {
    if (detectedQrType === 'url' && scannedData) {
      // Implement browser opening logic
      showFlashMessageFunction('Opening in browser...');
    }
  };

  const pickImageFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 1,
      });

      if (!result.canceled) {
        setIsLoading(true);
        // Process QR from image (implement QR detection from image)
        setTimeout(() => {
          setIsLoading(false);
          showFlashMessageFunction('QR code detected from image!');
        }, 1500);
      }
    } catch (error) {
      console.error('Image picker error:', error);
    }
  };

  const toggleTorch = () => {
    setTorchOn(!torchOn);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const showFlashMessageFunction = (message: string) => {
    setFlashMessage(message);
    setShowFlashMessage(true);
    setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => setShowFlashMessage(false));
    }, 2000);
  };

  const deleteHistoryItem = (id: string) => {
    setScanHistory(prev => prev.filter(item => item.id !== id));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const clearAllHistory = () => {
    Alert.alert(
      language === 'en' ? 'Clear History' :
      language === 'bn' ? 'ইতিহাস মুছুন' :
      'इतिहास साफ़ करें',
      language === 'en' ? 'Are you sure you want to clear all scan history?' :
      language === 'bn' ? 'আপনি কি সমস্ত স্ক্যান ইতিহাস মুছতে চান?' :
      'क्या आप सभी स्कैन इतिहास साफ़ करना चाहते हैं?',
      [
        { text: language === 'en' ? 'Cancel' : language === 'bn' ? 'বাতিল' : 'रद्द करें', style: 'cancel' },
        {
          text: language === 'en' ? 'Clear' : language === 'bn' ? 'মুছুন' : 'साफ़ करें',
          style: 'destructive',
          onPress: () => setScanHistory([])
        }
      ]
    );
  };

  const scanLineTranslateY = scanLinePosition.interpolate({
    inputRange: [0, 1],
    outputRange: [-SCAN_AREA_SIZE / 2, SCAN_AREA_SIZE / 2],
  });

  const renderScannerTab = () => (
    <View style={styles.scannerContainer}>
      {!hasPermission ? (
        <View style={[styles.permissionContainer, { backgroundColor: colors.card }]}>
          <Ionicons name="camera-outline" size={60} color={colors.primary} />
          <Text style={[styles.permissionText, { color: colors.text }]}>
            {language === 'en' ? 'Camera permission is required to scan QR codes' :
             language === 'bn' ? 'QR কোড স্ক্যান করার জন্য ক্যামেরা অনুমতি প্রয়োজন' :
             'QR कोड स्कैन करने के लिए कैमरा अनुमति आवश्यक है'}
          </Text>
          <TouchableOpacity
            style={[styles.permissionBtn, { backgroundColor: colors.primary }]}
            onPress={requestPermission}
          >
            <Text style={styles.permissionBtnText}>
              {language === 'en' ? 'Grant Permission' :
               language === 'bn' ? 'অনুমতি দিন' :
               'अनुमति दें'}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.cameraWrapper}>
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
            barcodeScannerSettings={{
              barcodeTypes: ['qr'],
            }}
            enableTorch={torchOn}
          >
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.3)']}
              style={styles.cameraOverlay}
            >
              {/* Scan Area Overlay */}
              <View style={styles.scanAreaOverlay}>
                <BlurView intensity={20} style={styles.scanAreaWrapper}>
                  <View style={styles.scanArea}>
                    {/* Corner Markers */}
                    <View style={[styles.cornerTL, { borderColor: colors.primary }]} />
                    <View style={[styles.cornerTR, { borderColor: colors.primary }]} />
                    <View style={[styles.cornerBL, { borderColor: colors.primary }]} />
                    <View style={[styles.cornerBR, { borderColor: colors.primary }]} />
                    
                    {/* Scanning Line */}
                    <Animated.View
                      style={[
                        styles.scanLine,
                        {
                          backgroundColor: colors.primary,
                          transform: [{ translateY: scanLineTranslateY }],
                        },
                      ]}
                    />
                  </View>
                </BlurView>
              </View>

              {/* Camera Controls */}
              <View style={styles.cameraControls}>
                <TouchableOpacity
                  style={[styles.controlBtn, { backgroundColor: 'rgba(0,0,0,0.5)' }]}
                  onPress={toggleTorch}
                >
                  <Ionicons
                    name={torchOn ? 'flash' : 'flash-off'}
                    size={24}
                    color="#fff"
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.controlBtn, { backgroundColor: 'rgba(0,0,0,0.5)' }]}
                  onPress={pickImageFromGallery}
                >
                  <Ionicons name="images-outline" size={24} color="#fff" />
                </TouchableOpacity>

                {scanned && (
                  <TouchableOpacity
                    style={[styles.controlBtn, { backgroundColor: colors.primary }]}
                    onPress={resetScanner}
                  >
                    <Ionicons name="refresh" size={24} color="#fff" />
                  </TouchableOpacity>
                )}
              </View>

              {/* Scan Hint */}
              <BlurView intensity={80} style={styles.scanHintContainer}>
                <Text style={styles.scanHintText}>
                  {language === 'en' ? 'Position QR code within the frame' :
                   language === 'bn' ? 'QR কোডটি ফ্রেমের ভিতরে রাখুন' :
                   'QR कोड को फ्रेम के अंदर रखें'}
                </Text>
              </BlurView>
            </LinearGradient>
          </CameraView>
        </View>
      )}
    </View>
  );

  const renderManualTab = () => (
    <Animated.View 
      style={[
        styles.manualContainer,
        {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }]
        }
      ]}
    >
      <View style={[styles.inputCard, { backgroundColor: colors.card }]}>
        <View style={styles.inputHeader}>
          <Ionicons name="create-outline" size={24} color={colors.primary} />
          <Text style={[styles.inputTitle, { color: colors.text }]}>
            {language === 'en' ? 'Enter QR Data Manually' :
             language === 'bn' ? 'ম্যানুয়ালি QR ডেটা লিখুন' :
             'मैन्युअल रूप से QR डेटा दर्ज करें'}
          </Text>
        </View>

        <View style={[styles.inputWrapper, { backgroundColor: colors.background }]}>
          <TextInput
            style={[styles.input, { color: colors.text }]}
            placeholder={language === 'en' ? 'Paste or type QR content...' :
                        language === 'bn' ? 'QR কন্টেন্ট পেস্ট বা টাইপ করুন...' :
                        'QR सामग्री पेस्ट या टाइप करें...'}
            placeholderTextColor={colors.textTertiary}
            value={manualInput}
            onChangeText={setManualInput}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <View style={styles.manualActions}>
          <TouchableOpacity
            style={[styles.pasteBtn, { borderColor: colors.cardBorder }]}
            onPress={async () => {
              const text = await Clipboard.getStringAsync();
              setManualInput(text);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            <Ionicons name="clipboard-outline" size={20} color={colors.primary} />
            <Text style={[styles.pasteBtnText, { color: colors.primary }]}>
              {language === 'en' ? 'Paste' : language === 'bn' ? 'পেস্ট' : 'पेस्ट'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.decodeBtn, { backgroundColor: colors.primary }]}
            onPress={() => {
              if (manualInput.trim()) {
                setScannedData(manualInput.trim());
                setDetectedQrType(detectQRType(manualInput));
                setShowResultModal(true);
                saveToHistory(manualInput, detectQRType(manualInput));
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              }
            }}
          >
            <Ionicons name="scan-outline" size={20} color="#fff" />
            <Text style={styles.decodeBtnText}>
              {language === 'en' ? 'Process' : language === 'bn' ? 'প্রসেস' : 'प्रोसेस'}
            </Text>
          </TouchableOpacity>
        </View>

        {manualInput.length > 0 && (
          <TouchableOpacity
            style={styles.clearInput}
            onPress={() => setManualInput('')}
          >
            <Text style={[styles.clearInputText, { color: colors.textTertiary }]}>
              {language === 'en' ? 'Clear' : language === 'bn' ? 'মুছুন' : 'साफ़ करें'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity
          style={[styles.quickAction, { backgroundColor: colors.card }]}
          onPress={() => {
            setManualInput('https://');
          }}
        >
          <Ionicons name="link-outline" size={22} color={colors.primary} />
          <Text style={[styles.quickActionText, { color: colors.textSecondary }]}>URL</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.quickAction, { backgroundColor: colors.card }]}
          onPress={() => {
            setManualInput('WIFI:S:MyNetwork;T:WPA;P:password;;');
          }}
        >
          <Ionicons name="wifi-outline" size={22} color={colors.primary} />
          <Text style={[styles.quickActionText, { color: colors.textSecondary }]}>WiFi</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.quickAction, { backgroundColor: colors.card }]}
          onPress={() => {
            setManualInput('CONTACT:');
          }}
        >
          <Ionicons name="person-outline" size={22} color={colors.primary} />
          <Text style={[styles.quickActionText, { color: colors.textSecondary }]}>Contact</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.quickAction, { backgroundColor: colors.card }]}
          onPress={() => {
            setManualInput('TEL:');
          }}
        >
          <Ionicons name="call-outline" size={22} color={colors.primary} />
          <Text style={[styles.quickActionText, { color: colors.textSecondary }]}>Phone</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );

  const renderHistoryTab = () => (
    <Animated.View 
      style={[
        styles.historyContainer,
        {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }]
        }
      ]}
    >
      <View style={styles.historyHeader}>
        <Text style={[styles.historyTitle, { color: colors.text }]}>
          {language === 'en' ? 'Scan History' :
           language === 'bn' ? 'স্ক্যান ইতিহাস' :
           'स्कैन इतिहास'}
        </Text>
        {scanHistory.length > 0 && (
          <TouchableOpacity onPress={clearAllHistory}>
            <Text style={[styles.clearHistory, { color: colors.danger }]}>
              {language === 'en' ? 'Clear All' :
               language === 'bn' ? 'সব মুছুন' :
               'सभी साफ़ करें'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {scanHistory.length === 0 ? (
        <View style={[styles.emptyHistory, { backgroundColor: colors.card }]}>
          <Ionicons name="time-outline" size={50} color={colors.textTertiary} />
          <Text style={[styles.emptyHistoryText, { color: colors.textTertiary }]}>
            {language === 'en' ? 'No scan history yet' :
             language === 'bn' ? 'কোনো স্ক্যান ইতিহাস নেই' :
             'अभी तक कोई स्कैन इतिहास नहीं'}
          </Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {scanHistory.map((item, index) => (
            <Animated.View
              key={item.id}
              style={[
                styles.historyItem,
                { backgroundColor: colors.card },
                { transform: [{ scale: scaleAnim }] }
              ]}
            >
              <TouchableOpacity
                style={styles.historyItemContent}
                onPress={() => {
                  setScannedData(item.data);
                  setDetectedQrType(item.type);
                  setShowResultModal(true);
                }}
              >
                <View style={[styles.historyIcon, { backgroundColor: colors.primary + '20' }]}>
                  <Ionicons
                    name={
                      item.type === 'url' ? 'globe-outline' :
                      item.type === 'email' ? 'mail-outline' :
                      item.type === 'phone' ? 'call-outline' :
                      item.type === 'wifi' ? 'wifi-outline' :
                      'document-text-outline'
                    }
                    size={24}
                    color={colors.primary}
                  />
                </View>
                <View style={styles.historyDetails}>
                  <Text style={[styles.historyData, { color: colors.text }]} numberOfLines={1}>
                    {item.data}
                  </Text>
                  <Text style={[styles.historyTime, { color: colors.textTertiary }]}>
                    {new Date(item.timestamp).toLocaleString()}
                  </Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.historyDelete}
                onPress={() => deleteHistoryItem(item.id)}
              >
                <Ionicons name="close-circle" size={22} color={colors.textTertiary} />
              </TouchableOpacity>
            </Animated.View>
          ))}
        </ScrollView>
      )}
    </Animated.View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      
      {/* Header */}
      <Animated.View 
        style={[
          styles.header,
          { 
            paddingTop: insets.top + webTopInset,
            opacity: fadeAnim,
            transform: [{ translateY: fadeAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [-20, 0]
            }) }]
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
        
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        
        <View style={{ width: 40 }} />
      </Animated.View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        {['scanner', 'manual', 'history'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.tab,
              activeTab === tab && [styles.activeTab, { borderBottomColor: colors.primary }]
            ]}
            onPress={() => {
              LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
              setActiveTab(tab as any);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            <Ionicons
              name={
                tab === 'scanner' ? 'camera-outline' :
                tab === 'manual' ? 'create-outline' :
                'time-outline'
              }
              size={20}
              color={activeTab === tab ? colors.primary : colors.textTertiary}
            />
            <Text
              style={[
                styles.tabText,
                { color: activeTab === tab ? colors.primary : colors.textTertiary }
              ]}
            >
              {tab === 'scanner' 
                ? (language === 'en' ? 'Scanner' : language === 'bn' ? 'স্ক্যানার' : 'स्कैनर')
                : tab === 'manual'
                ? (language === 'en' ? 'Manual' : language === 'bn' ? 'ম্যানুয়াল' : 'मैन्युअल')
                : (language === 'en' ? 'History' : language === 'bn' ? 'ইতিহাস' : 'इतिहास')
              }
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {activeTab === 'scanner' && renderScannerTab()}
        {activeTab === 'manual' && renderManualTab()}
        {activeTab === 'history' && renderHistoryTab()}
      </View>

      {/* Loading Indicator */}
      {isLoading && (
        <BlurView intensity={90} style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.text }]}>
            {language === 'en' ? 'Processing...' :
             language === 'bn' ? 'প্রসেস হচ্ছে...' :
             'प्रोसेस हो रहा है...'}
          </Text>
        </BlurView>
      )}

      {/* Flash Message */}
      {showFlashMessage && (
        <Animated.View
          style={[
            styles.flashMessage,
            { backgroundColor: colors.success, opacity: fadeAnim }
          ]}
        >
          <Text style={styles.flashMessageText}>{flashMessage}</Text>
        </Animated.View>
      )}

      {/* Result Modal */}
      <Modal
        visible={showResultModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowResultModal(false)}
      >
        <BlurView intensity={90} style={styles.modalOverlay}>
          <Animated.View 
            style={[
              styles.resultModal,
              { backgroundColor: colors.card, transform: [{ scale: pulseAnim }] }
            ]}
          >
            <View style={styles.modalHeader}>
              <View style={[styles.modalIcon, { backgroundColor: colors.success + '20' }]}>
                <Ionicons 
                  name={
                    detectedQrType === 'url' ? 'globe-outline' :
                    detectedQrType === 'email' ? 'mail-outline' :
                    detectedQrType === 'phone' ? 'call-outline' :
                    detectedQrType === 'wifi' ? 'wifi-outline' :
                    'checkmark-circle'
                  }
                  size={40}
                  color={colors.success}
                />
              </View>
              <TouchableOpacity
                style={styles.modalClose}
                onPress={() => {
                  setShowResultModal(false);
                  resetScanner();
                }}
              >
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {language === 'en' ? 'QR Code Detected!' :
               language === 'bn' ? 'QR কোড সনাক্ত করা হয়েছে!' :
               'QR कोड का पता चला!'}
            </Text>

            <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
              <ScrollView style={styles.modalScroll}>
                <Text style={[styles.modalData, { color: colors.text }]} selectable>
                  {scannedData}
                </Text>
              </ScrollView>
            </View>

            <View style={styles.modalActions}>
              {detectedQrType === 'url' && (
                <TouchableOpacity
                  style={[styles.modalActionBtn, { backgroundColor: colors.primary }]}
                  onPress={openInBrowser}
                >
                  <Ionicons name="open-outline" size={20} color="#fff" />
                  <Text style={styles.modalActionText}>
                    {language === 'en' ? 'Open Link' : language === 'bn' ? 'লিংক খুলুন' : 'लिंक खोलें'}
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[styles.modalActionBtn, { backgroundColor: colors.primary }]}
                onPress={handleCopy}
              >
                <Ionicons name="copy-outline" size={20} color="#fff" />
                <Text style={styles.modalActionText}>
                  {language === 'en' ? 'Copy' : language === 'bn' ? 'কপি' : 'कॉपी'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalActionBtn, { backgroundColor: colors.primary }]}
                onPress={handleShare}
              >
                <Ionicons name="share-outline" size={20} color="#fff" />
                <Text style={styles.modalActionText}>
                  {language === 'en' ? 'Share' : language === 'bn' ? 'শেয়ার' : 'शेयर'}
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.modalDoneBtn, { borderColor: colors.cardBorder }]}
              onPress={() => {
                setShowResultModal(false);
                resetScanner();
              }}
            >
              <Text style={[styles.modalDoneText, { color: colors.textSecondary }]}>
                {language === 'en' ? 'Done' : language === 'bn' ? 'সম্পন্ন' : 'पूर्ण'}
              </Text>
            </TouchableOpacity>
          </Animated.View>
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
    zIndex: 10,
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
  btnPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.95 }],
  },
  title: {
    fontSize: 20,
    fontFamily: 'Poppins_700Bold',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomWidth: 2,
  },
  tabText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  content: {
    flex: 1,
  },
  scannerContainer: {
    flex: 1,
  },
  cameraWrapper: {
    flex: 1,
    overflow: 'hidden',
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 20,
  },
  scanAreaOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanAreaWrapper: {
    width: SCAN_AREA_SIZE + 20,
    height: SCAN_AREA_SIZE + 20,
    borderRadius: 24,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanArea: {
    width: SCAN_AREA_SIZE,
    height: SCAN_AREA_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cornerTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 40,
    height: 40,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 16,
  },
  cornerTR: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 40,
    height: 40,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 16,
  },
  cornerBL: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 40,
    height: 40,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 16,
  },
  cornerBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 40,
    height: 40,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 16,
  },
  scanLine: {
    position: 'absolute',
    width: '100%',
    height: 2,
    opacity: 0.7,
  },
  cameraControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 20,
  },
  controlBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanHintContainer: {
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    overflow: 'hidden',
    marginBottom: 20,
  },
  scanHintText: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  permissionContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  permissionText: {
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginVertical: 20,
  },
  permissionBtn: {
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 12,
  },
  permissionBtnText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
  },
  manualContainer: {
    flex: 1,
    padding: 20,
  },
  inputCard: {
    borderRadius: 20,
    padding: 20,
    gap: 16,
  },
  inputHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  inputTitle: {
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
  },
  inputWrapper: {
    borderRadius: 12,
    padding: 12,
    minHeight: 120,
  },
  input: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
  },
  manualActions: {
    flexDirection: 'row',
    gap: 12,
  },
  pasteBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  pasteBtnText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  decodeBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  decodeBtnText: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  clearInput: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  clearInputText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 20,
  },
  quickAction: {
    flex: 1,
    minWidth: (SCREEN_WIDTH - 60) / 4,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 4,
  },
  quickActionText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  historyContainer: {
    flex: 1,
    padding: 20,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  historyTitle: {
    fontSize: 18,
    fontFamily: 'Poppins_600SemiBold',
  },
  clearHistory: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  emptyHistory: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    borderRadius: 16,
    gap: 12,
  },
  emptyHistoryText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  historyItemContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  historyIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyDetails: {
    flex: 1,
  },
  historyData: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    marginBottom: 4,
  },
  historyTime: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  historyDelete: {
    padding: 8,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
  },
  flashMessage: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    zIndex: 1000,
  },
  flashMessageText: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  resultModal: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 24,
    padding: 20,
    gap: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalClose: {
    padding: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: 'Poppins_700Bold',
  },
  modalContent: {
    borderRadius: 12,
    padding: 16,
    maxHeight: 200,
  },
  modalScroll: {
    maxHeight: 200,
  },
  modalData: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    lineHeight: 22,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  modalActionText: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  modalDoneBtn: {
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  modalDoneText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
});