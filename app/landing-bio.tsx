import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  StyleSheet, Text, View, Pressable, Platform, TextInput,
  ScrollView, Dimensions, Modal, Animated, Alert,
  StatusBar, Share, ActivityIndicator, Switch, Image,
} from 'react-native';
import { Ionicons, Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { WebView } from 'react-native-webview';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '@/lib/theme';
import { useLanguage } from '@/lib/i18n';
import { useInterstitialAd, InterstitialAdModal } from '@/lib/ad-components';
import { getLandingPageById, generateLandingPageHTML } from '@/app/landing/landing-page';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const IS_WEB = Platform.OS === 'web';

const COLORS = {
  primary: '#6366f1',
  secondary: '#ec4899',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#3b82f6',
  dark: '#0f172a',
  light: '#f8fafc',
  gradient1: ['#6366f1', '#8b5cf6', '#d946ef'],
};

// ============================================
// ALL FORM FIELDS - COMPLETE LIST
// ============================================
const FORM_FIELDS = [
  // Basic Info
  { id: 'fullName', label: 'Full Name', icon: 'person', type: 'text', category: 'basic' },
  { id: 'displayName', label: 'Display Name / Brand', icon: 'pricetag', type: 'text', category: 'basic' },
  { id: 'profilePhoto', label: 'Profile Photo', icon: 'image', type: 'image', category: 'basic' },
  { id: 'shortBio', label: 'Short Bio (Tagline)', icon: 'chatbubble', type: 'textarea', category: 'basic' },
  { id: 'aboutMe', label: 'About Me', icon: 'document-text', type: 'textarea', category: 'basic' },
  { id: 'location', label: 'Location (City, Country)', icon: 'location', type: 'text', category: 'basic' },
  
  // Contact
  { id: 'email', label: 'Email', icon: 'mail', type: 'email', category: 'contact' },
  { id: 'phone', label: 'Phone (Optional)', icon: 'call', type: 'phone', category: 'contact' },
  { id: 'website', label: 'Website', icon: 'globe', type: 'url', category: 'contact' },
  
  // Social Media
  { id: 'instagram', label: 'Instagram', icon: 'logo-instagram', type: 'text', category: 'social' },
  { id: 'tiktok', label: 'TikTok', icon: 'logo-tiktok', type: 'text', category: 'social' },
  { id: 'youtube', label: 'YouTube', icon: 'logo-youtube', type: 'text', category: 'social' },
  { id: 'xTwitter', label: 'X (Twitter)', icon: 'logo-twitter', type: 'text', category: 'social' },
  { id: 'facebook', label: 'Facebook', icon: 'logo-facebook', type: 'text', category: 'social' },
  { id: 'linkedin', label: 'LinkedIn', icon: 'logo-linkedin', type: 'text', category: 'social' },
  { id: 'github', label: 'GitHub', icon: 'logo-github', type: 'text', category: 'social' },
  
  // Professional
  { id: 'jobTitle', label: 'Job Title', icon: 'briefcase', type: 'text', category: 'professional' },
  { id: 'companyName', label: 'Company Name', icon: 'business', type: 'text', category: 'professional' },
  { id: 'portfolioLink', label: 'Portfolio Link', icon: 'link', type: 'url', category: 'professional' },
  { id: 'services', label: 'Services Offered', icon: 'construct', type: 'textarea', category: 'professional' },
  { id: 'pricing', label: 'Pricing Info', icon: 'cash', type: 'textarea', category: 'professional' },
  { id: 'bookCallLink', label: 'Book a Call (Calendly)', icon: 'calendar', type: 'url', category: 'professional' },
  { id: 'resumeUpload', label: 'Resume (PDF)', icon: 'document', type: 'file', category: 'professional' },
  
  // Actions
  { id: 'shopNow', label: 'Shop Now Link', icon: 'cart', type: 'url', category: 'actions' },
  { id: 'bookNow', label: 'Book Now Link', icon: 'calendar', type: 'url', category: 'actions' },
  { id: 'donateLink', label: 'Donate Link', icon: 'heart', type: 'url', category: 'actions' },
  { id: 'subscribeLink', label: 'Subscribe Link', icon: 'newspaper', type: 'url', category: 'actions' },
  { id: 'contactMe', label: 'Contact Me Link', icon: 'chatbubbles', type: 'url', category: 'actions' },
  { id: 'downloadAppLink', label: 'Download App Link', icon: 'download', type: 'url', category: 'actions' },
  
  // Custom Buttons
  { id: 'customButton1Text', label: 'Custom Button 1 Text', icon: 'add-circle', type: 'text', category: 'custom' },
  { id: 'customButton1Link', label: 'Custom Button 1 Link', icon: 'link', type: 'url', category: 'custom' },
  { id: 'customButton2Text', label: 'Custom Button 2 Text', icon: 'add-circle', type: 'text', category: 'custom' },
  { id: 'customButton2Link', label: 'Custom Button 2 Link', icon: 'link', type: 'url', category: 'custom' },
  
  // Media
  { id: 'galleryImages', label: 'Gallery Images', icon: 'images', type: 'images', category: 'media' },
  { id: 'featuredVideo', label: 'Featured Video (YouTube)', icon: 'videocam', type: 'url', category: 'media' },
  { id: 'bannerImage', label: 'Banner Image', icon: 'image', type: 'image', category: 'media' },
  { id: 'logoUpload', label: 'Logo Upload', icon: 'logo', type: 'image', category: 'media' },
  
  // Payment & Monetization
  { id: 'stripeEmail', label: 'Stripe Connect Email', icon: 'card', type: 'email', category: 'payment' },
  { id: 'paypalLink', label: 'PayPal Link', icon: 'logo-paypal', type: 'url', category: 'payment' },
  { id: 'tipJarAmount', label: 'Tip Jar Amount ($)', icon: 'gift', type: 'number', category: 'payment' },
  { id: 'enableSubscriptions', label: 'Enable Subscriptions', icon: 'repeat', type: 'boolean', category: 'payment' },
  { id: 'affiliateLink', label: 'Affiliate Link', icon: 'people', type: 'url', category: 'payment' },
  
  // Custom Links (Unlimited)
  { id: 'customLinks', label: 'Custom Links (Label | URL)', icon: 'link', type: 'multiline', category: 'custom' },
  { id: 'redirectUrl', label: 'Auto Redirect URL', icon: 'rocket', type: 'url', category: 'custom' },
];

// ============================================
// CATEGORIES FOR FORM ORGANIZATION
// ============================================
const FORM_CATEGORIES = [
  { id: 'basic', label: 'Basic Info', icon: 'person', color: '#6366f1' },
  { id: 'contact', label: 'Contact', icon: 'mail', color: '#10b981' },
  { id: 'social', label: 'Social Media', icon: 'share-social', color: '#ec4899' },
  { id: 'professional', label: 'Professional', icon: 'briefcase', color: '#f59e0b' },
  { id: 'actions', label: 'Action Buttons', icon: 'flash', color: '#ef4444' },
  { id: 'custom', label: 'Custom Buttons', icon: 'add', color: '#8b5cf6' },
  { id: 'media', label: 'Media', icon: 'images', color: '#14b8a6' },
  { id: 'payment', label: 'Payment & Monetization', icon: 'card', color: '#06b6d4' },
];

// ============================================
// STORAGE KEYS
// ============================================
const STORAGE_KEYS = {
  FORM_DATA: '@landing_bio_form_data',
  RECENT_TEMPLATES: '@landing_bio_recent',
  SAVED_DRAFTS: '@landing_bio_drafts',
};

// ============================================
// PRESET COLORS
// ============================================
const PRESET_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#10b981', 
  '#f59e0b', '#ef4444', '#3b82f6', '#14b8a6'
];

// ============================================
// MAIN COMPONENT
// ============================================
const LandingBioScreen = () => {
  const { colors, isDark } = useTheme();
  const { t, language } = useLanguage();
  const insets = useSafeAreaInsets();
  const [activeStep, setActiveStep] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewMode, setPreviewMode] = useState('mobile');
  const [isLoading, setIsLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [activeCategory, setActiveCategory] = useState('basic');
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const [recentTemplates, setRecentTemplates] = useState([]);
  const [savedDrafts, setSavedDrafts] = useState([]);
  const [formData, setFormData] = useState({
    // Basic
    fullName: '',
    displayName: '',
    profilePhoto: '',
    shortBio: '',
    aboutMe: '',
    location: '',
    
    // Contact
    email: '',
    phone: '',
    website: '',
    
    // Social
    instagram: '',
    tiktok: '',
    youtube: '',
    xTwitter: '',
    facebook: '',
    linkedin: '',
    github: '',
    
    // Professional
    jobTitle: '',
    companyName: '',
    portfolioLink: '',
    services: '',
    pricing: '',
    bookCallLink: '',
    resumeUpload: '',
    
    // Actions
    shopNow: '',
    bookNow: '',
    donateLink: '',
    subscribeLink: '',
    contactMe: '',
    downloadAppLink: '',
    
    // Custom Buttons
    customButton1Text: '',
    customButton1Link: '',
    customButton2Text: '',
    customButton2Link: '',
    
    // Media
    galleryImages: '',
    featuredVideo: '',
    bannerImage: '',
    logoUpload: '',
    
    // Payment
    stripeEmail: '',
    paypalLink: '',
    tipJarAmount: '',
    enableSubscriptions: false,
    affiliateLink: '',
    
    // Custom Links
    customLinks: '',
    redirectUrl: '',
  });

  const toastTimer = useRef(null);
  const adHook = useInterstitialAd('interstitial_share');

  // Load saved data
  useEffect(() => {
    loadSavedData();
  }, []);

  useEffect(() => {
    if (autoSaveEnabled) {
      saveFormData();
    }
  }, [formData, autoSaveEnabled]);

  const loadSavedData = async () => {
    try {
      const savedForm = await AsyncStorage.getItem(STORAGE_KEYS.FORM_DATA);
      if (savedForm) setFormData(JSON.parse(savedForm));
      
      const recent = await AsyncStorage.getItem(STORAGE_KEYS.RECENT_TEMPLATES);
      if (recent) setRecentTemplates(JSON.parse(recent));
      
      const drafts = await AsyncStorage.getItem(STORAGE_KEYS.SAVED_DRAFTS);
      if (drafts) setSavedDrafts(JSON.parse(drafts));
    } catch (error) {
      console.log('Error loading saved data:', error);
    }
  };

  const saveFormData = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.FORM_DATA, JSON.stringify(formData));
    } catch (error) {
      console.log('Error saving form data:', error);
    }
  };

  const saveRecentTemplate = async (template) => {
    try {
      const updated = [template, ...recentTemplates.filter(t => t.id !== template.id)].slice(0, 5);
      setRecentTemplates(updated);
      await AsyncStorage.setItem(STORAGE_KEYS.RECENT_TEMPLATES, JSON.stringify(updated));
    } catch (error) {
      console.log('Error saving recent template:', error);
    }
  };

  const saveDraft = async () => {
    try {
      const draft = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        template: selectedTemplate,
        data: formData,
      };
      const updated = [draft, ...savedDrafts].slice(0, 10);
      setSavedDrafts(updated);
      await AsyncStorage.setItem(STORAGE_KEYS.SAVED_DRAFTS, JSON.stringify(updated));
      showToastMessage('Draft saved successfully!');
    } catch (error) {
      console.log('Error saving draft:', error);
    }
  };

  // Image picker
  const pickImage = async (field) => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permission Required', 'You need to allow access to your photos');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        const base64 = `data:image/jpeg;base64,${result.assets[0].base64}`;
        setFormData({ ...formData, [field]: base64 });
        showToastMessage('Image uploaded!');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  // Generate HTML from template
  const generateHTML = useCallback(() => {
    if (!selectedTemplate) return '';
    return generateLandingPageHTML(selectedTemplate.id, formData);
  }, [selectedTemplate, formData]);

  // Handlers
  const showToastMessage = useCallback((message) => {
    setToastMessage(message);
    setShowToast(true);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setShowToast(false), 2000);
  }, []);

  const handleCopy = useCallback(async () => {
    const html = generateHTML();
    await Clipboard.setStringAsync(html);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    showToastMessage('HTML copied to clipboard!');
  }, [generateHTML]);

  const handleShare = useCallback(async () => {
    try {
      const html = generateHTML();
      const fileName = `landing-${Date.now()}.html`;
      
      if (IS_WEB) {
        await Clipboard.setStringAsync(html);
        showToastMessage('HTML copied!');
      } else {
        const fileUri = FileSystem.documentDirectory + fileName;
        await FileSystem.writeAsStringAsync(fileUri, html);
        await Share.share({
          title: 'Landing Page',
          message: 'Check out my landing page!',
          url: fileUri,
        });
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      Alert.alert('Error', 'Failed to share');
    }
  }, [generateHTML]);

  const handleDownload = useCallback(async () => {
    try {
      const html = generateHTML();
      const fileName = `landing-${Date.now()}.html`;
      
      if (IS_WEB) {
        const blob = new Blob([html], { type: 'text/html' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();
        window.URL.revokeObjectURL(url);
      } else {
        const fileUri = FileSystem.documentDirectory + fileName;
        await FileSystem.writeAsStringAsync(fileUri, html);
        Alert.alert('Download Complete', `File saved as ${fileName}`);
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showToastMessage('File downloaded!');
    } catch (error) {
      Alert.alert('Error', 'Failed to download');
    }
  }, [generateHTML]);

  const handleSelectTemplate = (template) => {
    setSelectedTemplate(template);
    saveRecentTemplate(template);
    setActiveStep(2);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  // Render form field based on type
  const renderField = (field) => {
    switch(field.type) {
      case 'image':
        return (
          <Pressable onPress={() => pickImage(field.id)} style={styles.imageUpload}>
            {formData[field.id] ? (
              <Image source={{ uri: formData[field.id] }} style={styles.imagePreview} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Ionicons name="camera" size={24} color="#94a3b8" />
                <Text style={styles.imagePlaceholderText}>Upload Image</Text>
              </View>
            )}
          </Pressable>
        );
      
      case 'textarea':
        return (
          <TextInput
            style={[styles.fieldInput, styles.textArea]}
            placeholder={`Enter ${field.label}`}
            placeholderTextColor="#94a3b8"
            multiline
            numberOfLines={4}
            value={formData[field.id]}
            onChangeText={(text) => setFormData({...formData, [field.id]: text})}
          />
        );
      
      case 'boolean':
        return (
          <Switch
            value={formData[field.id]}
            onValueChange={(value) => setFormData({...formData, [field.id]: value})}
            trackColor={{ false: '#e2e8f0', true: COLORS.primary }}
          />
        );
      
      case 'multiline':
        return (
          <TextInput
            style={[styles.fieldInput, styles.textArea, { minHeight: 100 }]}
            placeholder="Label 1 | URL 1\nLabel 2 | URL 2"
            placeholderTextColor="#94a3b8"
            multiline
            numberOfLines={4}
            value={formData[field.id]}
            onChangeText={(text) => setFormData({...formData, [field.id]: text})}
          />
        );
      
      default:
        return (
          <TextInput
            style={styles.fieldInput}
            placeholder={`Enter ${field.label}`}
            placeholderTextColor="#94a3b8"
            value={formData[field.id]}
            onChangeText={(text) => setFormData({...formData, [field.id]: text})}
            keyboardType={field.type === 'email' ? 'email-address' : field.type === 'phone' ? 'phone-pad' : field.type === 'url' ? 'url' : field.type === 'number' ? 'numeric' : 'default'}
          />
        );
    }
  };

  // Render form step
  const renderFormStep = () => (
    <View style={styles.formContainer}>
      {/* Category Selector */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
        {FORM_CATEGORIES.map(cat => (
          <Pressable
            key={cat.id}
            onPress={() => setActiveCategory(cat.id)}
            style={[
              styles.categoryChip,
              activeCategory === cat.id && styles.categoryChipActive,
              { borderColor: cat.color }
            ]}
          >
            <Ionicons 
              name={cat.icon} 
              size={16} 
              color={activeCategory === cat.id ? '#fff' : cat.color} 
            />
            <Text style={[
              styles.categoryChipText,
              activeCategory === cat.id && styles.categoryChipTextActive
            ]}>
              {cat.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Form Fields */}
      <ScrollView showsVerticalScrollIndicator={false} style={styles.formScroll}>
        <View style={styles.formCard}>
          {FORM_FIELDS.filter(f => f.category === activeCategory).map(field => (
            <View key={field.id} style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>
                <Ionicons name={field.icon} size={14} color={COLORS.primary} /> {field.label}
              </Text>
              {renderField(field)}
            </View>
          ))}
        </View>

        {/* Next Button */}
        <Pressable onPress={() => setActiveStep(1)} style={styles.nextButton}>
          <LinearGradient colors={COLORS.gradient1} style={styles.nextButtonGradient}>
            <Text style={styles.nextButtonText}>Choose Template</Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </LinearGradient>
        </Pressable>
      </ScrollView>
    </View>
  );

  // Render templates step
  const renderTemplatesStep = () => {
    const templates = [
      { id: 'master-1', name: 'Complete Master Template', style: 'master', description: 'Complete template with all fields', animation: 'master' },
    ];

    return (
      <ScrollView contentContainerStyle={styles.templatesGrid}>
        <View style={styles.templatesRow}>
          {templates.map(template => (
            <Pressable
              key={template.id}
              onPress={() => handleSelectTemplate(template)}
              style={({ pressed }) => [
                styles.templateCard,
                pressed && styles.templateCardPressed
              ]}
            >
              <LinearGradient colors={['#f8fafc', '#f1f5f9']} style={styles.templatePreview}>
                <View style={styles.templateBadge}>
                  <Text style={styles.templateBadgeText}>{template.style}</Text>
                </View>
                <View style={styles.templateIconContainer}>
                  <LinearGradient colors={COLORS.gradient1} style={styles.templateIcon}>
                    <Text style={styles.templateIconEmoji}>✨</Text>
                  </LinearGradient>
                </View>
                <View style={styles.templateAnimation}>
                  <Text style={styles.animationText}>{template.animation}</Text>
                </View>
              </LinearGradient>
              <View style={styles.templateInfo}>
                <Text style={styles.templateName}>{template.name}</Text>
                <Text style={styles.templateDesc}>{template.description}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    );
  };

  // Render preview step
  const renderPreviewStep = () => (
    <View style={styles.previewContainer}>
      {/* Preview Header */}
      <View style={styles.previewHeader}>
        <View>
          <Text style={styles.previewTitle}>{selectedTemplate?.name}</Text>
          <Text style={styles.previewSubtitle}>{selectedTemplate?.style}</Text>
        </View>
        <View style={styles.previewActions}>
          <Pressable onPress={handleCopy} style={styles.previewAction}>
            <Ionicons name="copy-outline" size={20} color={COLORS.primary} />
          </Pressable>
          <Pressable onPress={handleShare} style={styles.previewAction}>
            <Ionicons name="share-outline" size={20} color={COLORS.primary} />
          </Pressable>
          <Pressable onPress={handleDownload} style={styles.previewAction}>
            <Ionicons name="download-outline" size={20} color={COLORS.primary} />
          </Pressable>
          <Pressable onPress={() => setShowPreview(true)} style={styles.previewAction}>
            <Ionicons name="expand-outline" size={20} color={COLORS.primary} />
          </Pressable>
        </View>
      </View>

      {/* Preview Mode Selector */}
      <View style={styles.previewModeSelector}>
        <Pressable onPress={() => setPreviewMode('mobile')} style={[styles.previewMode, previewMode === 'mobile' && styles.previewModeActive]}>
          <Ionicons name="phone-portrait" size={18} color={previewMode === 'mobile' ? COLORS.primary : '#94a3b8'} />
        </Pressable>
        <Pressable onPress={() => setPreviewMode('tablet')} style={[styles.previewMode, previewMode === 'tablet' && styles.previewModeActive]}>
          <Ionicons name="tablet-portrait" size={18} color={previewMode === 'tablet' ? COLORS.primary : '#94a3b8'} />
        </Pressable>
        <Pressable onPress={() => setPreviewMode('desktop')} style={[styles.previewMode, previewMode === 'desktop' && styles.previewModeActive]}>
          <Ionicons name="desktop" size={18} color={previewMode === 'desktop' ? COLORS.primary : '#94a3b8'} />
        </Pressable>
      </View>

      {/* Preview Frame */}
      <View style={[
        styles.previewFrame,
        previewMode === 'mobile' && styles.previewFrameMobile,
        previewMode === 'tablet' && styles.previewFrameTablet,
        previewMode === 'desktop' && styles.previewFrameDesktop,
      ]}>
        {IS_WEB ? (
          <ScrollView style={styles.webPreview}>
            <Text style={styles.webPreviewCode}>{generateHTML()}</Text>
          </ScrollView>
        ) : (
          <WebView
            source={{ html: generateHTML() }}
            style={styles.webview}
            onLoadStart={() => setIsLoading(true)}
            onLoadEnd={() => setIsLoading(false)}
          />
        )}
        {isLoading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.previewFooter}>
        <Pressable onPress={handleCopy} style={[styles.footerButton, styles.footerButtonLeft]}>
          <LinearGradient colors={COLORS.gradient1} style={styles.footerButtonGradient}>
            <Ionicons name="copy-outline" size={20} color="#fff" />
            <Text style={styles.footerButtonText}>Copy HTML</Text>
          </LinearGradient>
        </Pressable>
        <Pressable onPress={() => setActiveStep(1)} style={[styles.footerButton, styles.footerButtonRight]}>
          <LinearGradient colors={['#f1f5f9', '#e2e8f0']} style={styles.footerButtonGradientSecondary}>
            <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
            <Text style={styles.footerButtonSecondaryText}>Change Template</Text>
          </LinearGradient>
        </Pressable>
      </View>

      {/* Save Draft */}
      <Pressable onPress={saveDraft} style={styles.saveDraftButton}>
        <Ionicons name="bookmark-outline" size={18} color={COLORS.primary} />
        <Text style={styles.saveDraftText}>Save as Draft</Text>
      </Pressable>
    </View>
  );

  // Main render
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      
      {/* Header */}
      <View style={[styles.mainHeader, { paddingTop: insets.top }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={[styles.mainTitle, { color: colors.text }]}>
          {activeStep === 0 ? 'Create Landing Page' : activeStep === 1 ? 'Choose Template' : 'Preview'}
        </Text>
        <Pressable onPress={handleShare} style={styles.shareButton}>
          <Ionicons name="share-outline" size={22} color={colors.text} />
        </Pressable>
      </View>

      {/* Progress */}
      <View style={styles.progressContainer}>
        {[0, 1, 2].map((step) => (
          <React.Fragment key={step}>
            <Pressable onPress={() => step <= activeStep && setActiveStep(step)} style={[styles.progressStep, activeStep >= step && styles.progressStepActive]}>
              <Text style={[styles.progressStepText, activeStep >= step && styles.progressStepTextActive]}>{step + 1}</Text>
            </Pressable>
            {step < 2 && <View style={[styles.progressLine, activeStep > step && styles.progressLineActive]} />}
          </React.Fragment>
        ))}
      </View>

      {/* Content */}
      <View style={styles.content}>
        {activeStep === 0 && renderFormStep()}
        {activeStep === 1 && renderTemplatesStep()}
        {activeStep === 2 && renderPreviewStep()}
      </View>

      {/* Toast */}
      {showToast && (
        <BlurView intensity={80} tint="dark" style={styles.toast}>
          <Ionicons name="checkmark-circle" size={20} color="#10b981" />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </BlurView>
      )}

      {/* Full Preview Modal */}
      <Modal visible={showPreview} animationType="slide" onRequestClose={() => setShowPreview(false)}>
        <View style={[styles.modalContainer, { paddingTop: insets.top }]}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Full Preview</Text>
            <Pressable onPress={() => setShowPreview(false)} style={styles.modalClose}>
              <Ionicons name="close" size={24} color="#fff" />
            </Pressable>
          </View>
          {IS_WEB ? (
            <ScrollView style={styles.modalWebView}>
              <Text style={styles.modalWebText}>{generateHTML()}</Text>
            </ScrollView>
          ) : (
            <WebView source={{ html: generateHTML() }} style={styles.modalWebView} />
          )}
        </View>
      </Modal>

      <InterstitialAdModal visible={adHook.showAd} onDismiss={adHook.dismissAd} placement="interstitial_share" />
    </View>
  );
};

// ============================================
// STYLES
// ============================================
const styles = StyleSheet.create({
  container: { flex: 1 },
  mainHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  backButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  mainTitle: { fontSize: 20, fontFamily: 'Poppins_700Bold' },
  shareButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  progressStep: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressStepActive: { backgroundColor: COLORS.primary },
  progressStepText: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#64748b' },
  progressStepTextActive: { color: '#fff' },
  progressLine: { width: 50, height: 2, backgroundColor: '#e2e8f0', marginHorizontal: 8 },
  progressLineActive: { backgroundColor: COLORS.primary },
  content: { flex: 1 },
  
  // Form Styles
  formContainer: { flex: 1 },
  categoryScroll: { maxHeight: 50, marginBottom: 16, paddingHorizontal: 20 },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 30,
    borderWidth: 1,
    marginRight: 10,
    backgroundColor: '#fff',
    gap: 6,
  },
  categoryChipActive: { backgroundColor: COLORS.primary },
  categoryChipText: { fontSize: 13, fontFamily: 'Inter_500Medium', color: '#1e293b' },
  categoryChipTextActive: { color: '#fff' },
  formScroll: { flex: 1 },
  formCard: {
    marginHorizontal: 20,
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
  },
  fieldContainer: { marginBottom: 20 },
  fieldLabel: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#1e293b', marginBottom: 8 },
  fieldInput: {
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: '#1e293b',
  },
  textArea: { minHeight: 100, textAlignVertical: 'top' },
  imageUpload: { width: '100%', height: 150, borderRadius: 16, overflow: 'hidden' },
  imagePreview: { width: '100%', height: '100%', resizeMode: 'cover' },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    borderStyle: 'dashed',
  },
  imagePlaceholderText: { marginTop: 8, fontSize: 14, color: '#94a3b8' },
  nextButton: { marginHorizontal: 20, marginTop: 20, borderRadius: 20, overflow: 'hidden', marginBottom: 40 },
  nextButtonGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 18, gap: 8 },
  nextButtonText: { fontSize: 16, fontFamily: 'Inter_600SemiBold', color: '#fff' },
  
  // Template Styles
  templatesGrid: { paddingBottom: 40 },
  templatesRow: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 12 },
  templateCard: {
    width: (SCREEN_WIDTH - 44) / 2,
    backgroundColor: '#fff',
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 2,
  },
  templateCardPressed: { transform: [{ scale: 0.98 }] },
  templatePreview: { height: 140, padding: 12, position: 'relative' },
  templateBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(99,102,241,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 1,
  },
  templateBadgeText: { fontSize: 9, fontFamily: 'Inter_600SemiBold', color: COLORS.primary, textTransform: 'uppercase' },
  templateIconContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  templateIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  templateIconEmoji: { fontSize: 24 },
  templateAnimation: { position: 'absolute', bottom: 8, right: 8, backgroundColor: '#f1f5f9', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8 },
  animationText: { fontSize: 8, fontFamily: 'Inter_600SemiBold', color: '#64748b', textTransform: 'uppercase' },
  templateInfo: { padding: 12 },
  templateName: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#1e293b', marginBottom: 4 },
  templateDesc: { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#64748b', lineHeight: 14 },
  
  // Preview Styles
  previewContainer: { flex: 1, paddingHorizontal: 20 },
  previewHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  previewTitle: { fontSize: 20, fontFamily: 'Poppins_700Bold', color: '#1e293b', marginBottom: 4 },
  previewSubtitle: { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#64748b', textTransform: 'capitalize' },
  previewActions: { flexDirection: 'row', gap: 8 },
  previewAction: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f8fafc', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  previewModeSelector: { flexDirection: 'row', backgroundColor: '#f1f5f9', borderRadius: 30, padding: 4, marginBottom: 20, alignSelf: 'center' },
  previewMode: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 26 },
  previewModeActive: { backgroundColor: '#fff', elevation: 2 },
  previewFrame: { flex: 1, backgroundColor: '#f8fafc', borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 20 },
  previewFrameMobile: { maxWidth: 375, alignSelf: 'center', width: '100%' },
  previewFrameTablet: { maxWidth: 768, alignSelf: 'center', width: '100%' },
  previewFrameDesktop: { width: '100%' },
  webPreview: { flex: 1, padding: 16 },
  webPreviewCode: { fontSize: 12, fontFamily: 'monospace', color: '#1e293b', lineHeight: 18 },
  webview: { flex: 1 },
  loadingOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center' },
  previewFooter: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  footerButton: { flex: 1, borderRadius: 20, overflow: 'hidden' },
  footerButtonLeft: { shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12 },
  footerButtonRight: { shadowColor: '#94a3b8', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 },
  footerButtonGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, gap: 6 },
  footerButtonGradientSecondary: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, gap: 6 },
  footerButtonText: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#fff' },
  footerButtonSecondaryText: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: COLORS.primary },
  saveDraftButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, borderRadius: 16, backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 20 },
  saveDraftText: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: COLORS.primary },
  toast: { position: 'absolute', bottom: 100, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 30, backgroundColor: 'rgba(0,0,0,0.8)' },
  toastText: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#fff' },
  modalContainer: { flex: 1, backgroundColor: '#0f172a' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16 },
  modalTitle: { fontSize: 20, fontFamily: 'Poppins_700Bold', color: '#fff' },
  modalClose: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  modalWebView: { flex: 1 },
  modalWebText: { color: '#fff', fontSize: 12, fontFamily: 'monospace', padding: 20 },
});

// ============================================
// IMPORTANT: DEFAULT EXPORT
// ============================================
export default LandingBioScreen;