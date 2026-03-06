import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  StyleSheet, Text, View, Pressable, Platform, Dimensions,
  TextInput, ScrollView, PanResponder, Alert, Modal, FlatList,
  GestureResponderEvent, Linking, ActivityIndicator,
} from 'react-native';
import { Ionicons, Feather, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import * as NavigationBar from 'expo-navigation-bar';
import { useToast } from '@/lib/toast';
import ViewShot, { captureRef } from 'react-native-view-shot';
import { Image } from 'expo-image';
import { useTheme } from '@/lib/theme';
import { useLanguage, Language } from '@/lib/i18n';
import { quotes, getRandomQuote, Quote } from '@/lib/quotes-data';
import {
  gradientBackgrounds, solidBackgrounds, textColors,
  editorFonts, magicCombinations, GradientBg, EditorFont,
} from '@/lib/editor-data';
import { magicTemplates, templateStyles, MagicTemplate } from '@/lib/templates-data';
import { saveProject, getRecentProjects, SavedProject } from '@/lib/project-recovery';
import { BannerAd, useInterstitialAd, InterstitialAdModal } from '@/lib/ad-components';
import { useSubscription } from '@/lib/subscription';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CANVAS_PADDING = 20;

type BgType = 'gradient' | 'solid' | 'image';
type ToolTab = 'background' | 'text' | 'effects' | 'font' | 'color' | 'size' | 'stickers' | 'shapes' | 'templates' | 'canvas' | 'layers' | 'filters' | 'frames';

interface TextLayer {
  id: string;
  text: string;
  font: EditorFont;
  color: string;
  fontSize: number;
  position: { x: number; y: number };
  textAlign: 'left' | 'center' | 'right';
  letterSpacing: number;
  lineHeight: number;
  opacity: number;
  textShadow: boolean;
  shadowColor: string;
  shadowRadius: number;
  outline: boolean;
  outlineColor: string;
  outlineWidth: number;
  glow: boolean;
  glowColor: string;
  rotation: number;
  visible: boolean;
  locked: boolean;
  curvedText: boolean;
  curveRadius: number;
  gradientText: boolean;
  gradientColors: string[];
  flipH: boolean;
  flipV: boolean;
}

interface StickerItem {
  id: string;
  icon: string;
  iconSet: 'Ionicons' | 'MaterialIcons' | 'Feather';
  color: string;
  size: number;
  position: { x: number; y: number };
  rotation: number;
}

interface ShapeItem {
  id: string;
  type: 'rectangle' | 'circle' | 'line' | 'arrow' | 'triangle' | 'diamond';
  color: string;
  width: number;
  height: number;
  position: { x: number; y: number };
  opacity: number;
  rotation: number;
  borderWidth: number;
  filled: boolean;
}

interface ImageLayerItem {
  id: string;
  uri: string;
  width: number;
  height: number;
  position: { x: number; y: number };
  opacity: number;
  rotation: number;
}

type CanvasSize = { width: number; height: number; label: string };
const CANVAS_SIZES: CanvasSize[] = [
  { width: 1080, height: 1080, label: '1:1 Square' },
  { width: 1080, height: 1350, label: '4:5 Portrait' },
  { width: 1080, height: 1920, label: '9:16 Story' },
  { width: 1920, height: 1080, label: '16:9 Landscape' },
  { width: 1080, height: 1440, label: '3:4 Classic' },
  { width: 800, height: 800, label: 'WhatsApp DP' },
  { width: 1080, height: 566, label: 'FB Cover' },
  { width: 820, height: 312, label: 'Twitter Header' },
];

const FILTER_PRESETS = [
  { id: 'none', name: 'None', overlay: 'transparent', opacity: 0 },
  { id: 'warm', name: 'Warm', overlay: 'rgba(255,140,0,0.15)', opacity: 0.15 },
  { id: 'cool', name: 'Cool', overlay: 'rgba(0,100,255,0.12)', opacity: 0.12 },
  { id: 'vintage', name: 'Vintage', overlay: 'rgba(200,150,80,0.2)', opacity: 0.2 },
  { id: 'noir', name: 'Noir', overlay: 'rgba(0,0,0,0.35)', opacity: 0.35 },
  { id: 'sunset', name: 'Sunset', overlay: 'rgba(255,80,50,0.18)', opacity: 0.18 },
  { id: 'ocean', name: 'Ocean', overlay: 'rgba(0,80,120,0.15)', opacity: 0.15 },
  { id: 'forest', name: 'Forest', overlay: 'rgba(0,100,50,0.12)', opacity: 0.12 },
  { id: 'rose', name: 'Rose', overlay: 'rgba(255,100,130,0.15)', opacity: 0.15 },
  { id: 'sepia', name: 'Sepia', overlay: 'rgba(160,120,60,0.25)', opacity: 0.25 },
  { id: 'purple', name: 'Purple', overlay: 'rgba(100,0,200,0.12)', opacity: 0.12 },
  { id: 'golden', name: 'Golden', overlay: 'rgba(255,200,0,0.1)', opacity: 0.1 },
];

const FRAME_PRESETS = [
  { id: 'none', name: 'None', borderWidth: 0, borderColor: 'transparent', borderRadius: 0, padding: 0 },
  { id: 'thin-white', name: 'Thin White', borderWidth: 3, borderColor: '#FFFFFF', borderRadius: 0, padding: 8 },
  { id: 'thick-white', name: 'Thick White', borderWidth: 8, borderColor: '#FFFFFF', borderRadius: 0, padding: 12 },
  { id: 'thin-black', name: 'Thin Black', borderWidth: 3, borderColor: '#000000', borderRadius: 0, padding: 8 },
  { id: 'thick-black', name: 'Thick Black', borderWidth: 8, borderColor: '#000000', borderRadius: 0, padding: 12 },
  { id: 'rounded-white', name: 'Rounded', borderWidth: 4, borderColor: '#FFFFFF', borderRadius: 16, padding: 10 },
  { id: 'rounded-black', name: 'Rounded Dark', borderWidth: 4, borderColor: '#000000', borderRadius: 16, padding: 10 },
  { id: 'gold', name: 'Gold', borderWidth: 5, borderColor: '#DAA520', borderRadius: 0, padding: 10 },
  { id: 'silver', name: 'Silver', borderWidth: 5, borderColor: '#C0C0C0', borderRadius: 0, padding: 10 },
  { id: 'double-white', name: 'Double', borderWidth: 2, borderColor: '#FFFFFF', borderRadius: 0, padding: 16 },
  { id: 'polaroid', name: 'Polaroid', borderWidth: 0, borderColor: '#FFFFFF', borderRadius: 0, padding: 0 },
  { id: 'shadow-frame', name: 'Shadow', borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)', borderRadius: 8, padding: 10 },
];

const GRADIENT_TEXT_PRESETS = [
  { id: 'gt1', name: 'Sunset', colors: ['#FF512F', '#DD2476'] },
  { id: 'gt2', name: 'Ocean', colors: ['#2193b0', '#6dd5ed'] },
  { id: 'gt3', name: 'Gold', colors: ['#F7971E', '#FFD200'] },
  { id: 'gt4', name: 'Neon', colors: ['#00F260', '#0575E6'] },
  { id: 'gt5', name: 'Fire', colors: ['#f12711', '#f5af19'] },
  { id: 'gt6', name: 'Purple', colors: ['#8E2DE2', '#4A00E0'] },
  { id: 'gt7', name: 'Rose', colors: ['#ee9ca7', '#ffdde1'] },
  { id: 'gt8', name: 'Midnight', colors: ['#0f0c29', '#24243e'] },
];

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

function getCanvasDimensions(size: CanvasSize): { w: number; h: number } {
  const maxW = SCREEN_WIDTH - CANVAS_PADDING * 2;
  const maxH = SCREEN_HEIGHT * 0.62;
  const ratio = size.width / size.height;
  let w = maxW;
  let h = w / ratio;
  if (h > maxH) {
    h = maxH;
    w = h * ratio;
  }
  return { w, h };
}

function createDefaultLayer(text: string = '', language: Language = 'en', canvasW: number, canvasH: number): TextLayer {
  return {
    id: generateId(),
    text,
    font: editorFonts[0],
    color: '#FFFFFF',
    fontSize: 24,
    position: { x: canvasW / 2, y: canvasH / 2 },
    textAlign: 'center',
    letterSpacing: 0,
    lineHeight: 1.5,
    opacity: 1,
    textShadow: true,
    shadowColor: 'rgba(0,0,0,0.6)',
    shadowRadius: 4,
    outline: false,
    outlineColor: '#000000',
    outlineWidth: 1,
    glow: false,
    glowColor: '#FFFFFF',
    rotation: 0,
    visible: true,
    locked: false,
    curvedText: false,
    curveRadius: 150,
    gradientText: false,
    gradientColors: ['#FF512F', '#DD2476'],
    flipH: false,
    flipV: false,
  };
}

function DraggableItem({ position, onPositionChange, onTap, onDoubleTap, children, canvasWidth, canvasHeight, disabled, selected, onPinchResize }: {
  position: { x: number; y: number };
  onPositionChange: (pos: { x: number; y: number }) => void;
  onTap?: () => void;
  onDoubleTap?: () => void;
  children: React.ReactNode;
  canvasWidth: number;
  canvasHeight: number;
  disabled?: boolean;
  selected?: boolean;
  onPinchResize?: (scaleDelta: number) => void;
}) {
  const posRef = useRef(position);
  useEffect(() => { posRef.current = position; }, [position.x, position.y]);
  const initialPos = useRef({ x: 0, y: 0 });
  const moved = useRef(false);
  const lastTapTime = useRef(0);
  const [contentSize, setContentSize] = useState({ width: 0, height: 0 });

  const disabledRef = useRef(disabled);
  const onPositionChangeRef = useRef(onPositionChange);
  const onTapRef = useRef(onTap);
  const onDoubleTapRef = useRef(onDoubleTap);
  const canvasWRef = useRef(canvasWidth);
  const canvasHRef = useRef(canvasHeight);
  const onPinchResizeRef = useRef(onPinchResize);

  useEffect(() => { disabledRef.current = disabled; }, [disabled]);
  useEffect(() => { onPositionChangeRef.current = onPositionChange; }, [onPositionChange]);
  useEffect(() => { onTapRef.current = onTap; }, [onTap]);
  useEffect(() => { onDoubleTapRef.current = onDoubleTap; }, [onDoubleTap]);
  useEffect(() => { canvasWRef.current = canvasWidth; }, [canvasWidth]);
  useEffect(() => { canvasHRef.current = canvasHeight; }, [canvasHeight]);
  useEffect(() => { onPinchResizeRef.current = onPinchResize; }, [onPinchResize]);

  const initialPinchDist = useRef(0);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: (evt) => {
        if (disabledRef.current) return false;
        if (evt.nativeEvent.touches && evt.nativeEvent.touches.length >= 2) return true;
        return true;
      },
      onMoveShouldSetPanResponder: (evt, g) => {
        if (disabledRef.current) return false;
        if (evt.nativeEvent.touches && evt.nativeEvent.touches.length >= 2) return true;
        return Math.abs(g.dx) > 2 || Math.abs(g.dy) > 2;
      },
      onPanResponderGrant: (evt) => {
        initialPos.current = { ...posRef.current };
        moved.current = false;
        if (evt.nativeEvent.touches && evt.nativeEvent.touches.length >= 2) {
          const t = evt.nativeEvent.touches;
          initialPinchDist.current = Math.hypot(t[1].pageX - t[0].pageX, t[1].pageY - t[0].pageY);
        }
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      },
      onPanResponderMove: (evt, gestureState) => {
        if (evt.nativeEvent.touches && evt.nativeEvent.touches.length >= 2 && onPinchResizeRef.current) {
          const t = evt.nativeEvent.touches;
          const dist = Math.hypot(t[1].pageX - t[0].pageX, t[1].pageY - t[0].pageY);
          if (initialPinchDist.current > 0) {
            const scale = dist / initialPinchDist.current;
            onPinchResizeRef.current(scale);
            initialPinchDist.current = dist;
          }
          moved.current = true;
          return;
        }
        moved.current = true;
        const cw = canvasWRef.current;
        const ch = canvasHRef.current;
        const newX = Math.max(-20, Math.min(cw - 10, initialPos.current.x + gestureState.dx));
        const newY = Math.max(-20, Math.min(ch - 10, initialPos.current.y + gestureState.dy));
        onPositionChangeRef.current({ x: newX, y: newY });
      },
      onPanResponderRelease: () => {
        initialPinchDist.current = 0;
        if (!moved.current) {
          const now = Date.now();
          if (now - lastTapTime.current < 300 && onDoubleTapRef.current) {
            onDoubleTapRef.current();
            lastTapTime.current = 0;
          } else {
            if (onTapRef.current) onTapRef.current();
            lastTapTime.current = now;
          }
        }
      },
    })
  ).current;

  return (
    <View
      {...panResponder.panHandlers}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        setContentSize({ width, height });
      }}
      style={{
        position: 'absolute',
        left: position.x - contentSize.width / 2,
        top: position.y - contentSize.height / 2,
      }}
    >
      {children}
    </View>
  );
}

function CustomSlider({ value, min, max, step, onValueChange, trackColor, thumbColor }: {
  value: number;
  min: number;
  max: number;
  step: number;
  onValueChange: (v: number) => void;
  trackColor?: string;
  thumbColor?: string;
}) {
  const trackRef = useRef<View>(null);
  const pct = ((value - min) / (max - min)) * 100;
  const tColor = trackColor || '#0891B2';
  const thColor = thumbColor || '#0891B2';

  const handlePress = (evt: GestureResponderEvent) => {
    trackRef.current?.measure((_x, _y, w, _h, pageX) => {
      const localX = evt.nativeEvent.pageX - pageX;
      const ratio = Math.max(0, Math.min(1, localX / w));
      const raw = min + ratio * (max - min);
      const stepped = Math.round(raw / step) * step;
      const clamped = Math.max(min, Math.min(max, stepped));
      onValueChange(parseFloat(clamped.toFixed(2)));
    });
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: handlePress,
      onPanResponderMove: handlePress,
      onPanResponderRelease: () => {},
    })
  ).current;

  return (
    <View ref={trackRef} style={sliderStyles.track} {...panResponder.panHandlers}>
      <View style={[sliderStyles.filled, { width: `${pct}%`, backgroundColor: tColor }]} />
      <View style={[sliderStyles.thumb, { left: `${pct}%`, backgroundColor: thColor }]} />
    </View>
  );
}

const sliderStyles = StyleSheet.create({
  track: { height: 28, justifyContent: 'center', marginVertical: 4 },
  filled: { height: 4, borderRadius: 2, position: 'absolute' },
  thumb: { width: 20, height: 20, borderRadius: 10, position: 'absolute', marginLeft: -10, borderWidth: 2, borderColor: '#fff', elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.3, shadowRadius: 2 },
});

const STICKER_ICONS: { icon: string; set: 'Ionicons' | 'MaterialIcons' | 'Feather' }[] = [
  { icon: 'heart', set: 'Ionicons' },
  { icon: 'star', set: 'Ionicons' },
  { icon: 'flash', set: 'Ionicons' },
  { icon: 'flame', set: 'Ionicons' },
  { icon: 'diamond', set: 'Ionicons' },
  { icon: 'moon', set: 'Ionicons' },
  { icon: 'sunny', set: 'Ionicons' },
  { icon: 'cloud', set: 'Ionicons' },
  { icon: 'leaf', set: 'Ionicons' },
  { icon: 'flower', set: 'Ionicons' },
  { icon: 'musical-notes', set: 'Ionicons' },
  { icon: 'paw', set: 'Ionicons' },
  { icon: 'rocket', set: 'Ionicons' },
  { icon: 'trophy', set: 'Ionicons' },
  { icon: 'sparkles', set: 'Ionicons' },
  { icon: 'ribbon', set: 'Ionicons' },
  { icon: 'airplane', set: 'Ionicons' },
  { icon: 'cafe', set: 'Ionicons' },
  { icon: 'camera', set: 'Ionicons' },
  { icon: 'globe', set: 'Ionicons' },
  { icon: 'favorite', set: 'MaterialIcons' },
  { icon: 'pets', set: 'MaterialIcons' },
  { icon: 'auto-awesome', set: 'MaterialIcons' },
  { icon: 'bolt', set: 'MaterialIcons' },
  { icon: 'anchor', set: 'Feather' },
  { icon: 'award', set: 'Feather' },
  { icon: 'coffee', set: 'Feather' },
  { icon: 'compass', set: 'Feather' },
  { icon: 'feather', set: 'Feather' },
  { icon: 'gift', set: 'Feather' },
  { icon: 'headphones', set: 'Feather' },
  { icon: 'zap', set: 'Feather' },
];

const OVERLAY_COLORS = [
  'transparent', '#FF000040', '#00FF0040', '#0000FF40', '#FFFF0040',
  '#FF00FF40', '#00FFFF40', '#FF660040', '#66009940', '#00996640',
];

const SHARE_TARGETS = [
  { id: 'fb_post', label: 'Facebook Post', icon: 'logo-facebook', color: '#1877F2' },
  { id: 'fb_story', label: 'FB Story', icon: 'logo-facebook', color: '#1877F2' },
  { id: 'insta_story', label: 'Instagram Story', icon: 'logo-instagram', color: '#E4405F' },
  { id: 'insta_post', label: 'Instagram Post', icon: 'logo-instagram', color: '#E4405F' },
  { id: 'whatsapp', label: 'WhatsApp Status', icon: 'logo-whatsapp', color: '#25D366' },
  { id: 'telegram', label: 'Telegram', icon: 'send', color: '#0088CC' },
  { id: 'twitter', label: 'X / Twitter', icon: 'logo-twitter', color: '#1DA1F2' },
  { id: 'pinterest', label: 'Pinterest', icon: 'pin', color: '#E60023' },
  { id: 'save_gallery', label: 'Save to Gallery', icon: 'download-outline', color: '#4CAF50' },
  { id: 'more', label: 'More...', icon: 'share-social-outline', color: '#607D8B' },
];

export default function EditorScreen() {
  const params = useLocalSearchParams<{ quoteId?: string; backgroundImage?: string; magic?: string; templateId?: string; projectId?: string }>();
  const { colors, isDark } = useTheme();
  const { isPremium } = useSubscription();
  const { t, language } = useLanguage();
  const { showToast } = useToast();
  const insets = useSafeAreaInsets();
  const viewShotRef = useRef<ViewShot>(null);

  const [canvasSize, setCanvasSize] = useState<CanvasSize>(CANVAS_SIZES[1]);
  const canvasDims = useMemo(() => getCanvasDimensions(canvasSize), [canvasSize]);
  const CANVAS_WIDTH = canvasDims.w;
  const CANVAS_HEIGHT = canvasDims.h;

  const [bgType, setBgType] = useState<BgType>('gradient');
  const [selectedGradient, setSelectedGradient] = useState<GradientBg>(gradientBackgrounds[0]);
  const [solidColor, setSolidColor] = useState('#000000');
  const [bgImage, setBgImage] = useState<string | null>(null);
  const [textLayers, setTextLayers] = useState<TextLayer[]>([]);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null);
  const [stickers, setStickers] = useState<StickerItem[]>([]);
  const [shapes, setShapes] = useState<ShapeItem[]>([]);
  const [imageLayers, setImageLayers] = useState<ImageLayerItem[]>([]);
  const [overlayColor, setOverlayColor] = useState('transparent');
  const [overlayOpacity, setOverlayOpacity] = useState(0);
  const [brightnessOverlay, setBrightnessOverlay] = useState(0);
  const [contrastOverlay, setContrastOverlay] = useState(0);
  const [vignetteEnabled, setVignetteEnabled] = useState(false);
  const [vignetteIntensity, setVignetteIntensity] = useState(0.5);
  const [noiseEnabled, setNoiseEnabled] = useState(false);
  const [noiseOpacity, setNoiseOpacity] = useState(0.15);
  const [activeFilter, setActiveFilter] = useState(FILTER_PRESETS[0]);
  const [activeFrame, setActiveFrame] = useState(FRAME_PRESETS[0]);
  const [showGrid, setShowGrid] = useState(false);
  const [activeTab, setActiveTab] = useState<ToolTab>('background');
  const [showShareModal, setShowShareModal] = useState(false);
  const [showAdModal, setShowAdModal] = useState(false);
  const [showRecoveryModal, setShowRecoveryModal] = useState(false);
  const [recentProjects, setRecentProjects] = useState<SavedProject[]>([]);
  const [stickerColor, setStickerColor] = useState('#FFFFFF');
  const [selectedTemplateStyle, setSelectedTemplateStyle] = useState(templateStyles[0]);
  const [isSaving, setIsSaving] = useState(false);

  const saveInterstitial = useInterstitialAd('interstitial_save');
  const shareInterstitial = useInterstitialAd('interstitial_share');

  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const isUndoRedo = useRef(false);
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (Platform.OS === 'android') {
      NavigationBar.setVisibilityAsync('hidden');
      NavigationBar.setBehaviorAsync('overlay-swipe');
      return () => {
        NavigationBar.setVisibilityAsync('visible');
      };
    }
  }, []);

  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const selectedLayer = useMemo(() => {
    return textLayers.find(l => l.id === selectedLayerId) || null;
  }, [textLayers, selectedLayerId]);

  const getCurrentState = useCallback(() => ({
    canvasSize,
    bgType, selectedGradient, solidColor, bgImage,
    textLayers, stickers, shapes, imageLayers,
    overlayColor, overlayOpacity, brightnessOverlay, contrastOverlay,
    vignetteEnabled, vignetteIntensity, noiseEnabled, noiseOpacity,
  }), [canvasSize, bgType, selectedGradient, solidColor, bgImage, textLayers, stickers, shapes, imageLayers, overlayColor, overlayOpacity, brightnessOverlay, contrastOverlay, vignetteEnabled, vignetteIntensity, noiseEnabled, noiseOpacity]);

  const saveToHistory = useCallback(() => {
    if (isUndoRedo.current) {
      isUndoRedo.current = false;
      return;
    }
    const snap = JSON.stringify(getCurrentState());
    setHistory(prev => {
      const newHist = prev.slice(0, historyIndex + 1);
      newHist.push(snap);
      if (newHist.length > 50) newHist.shift();
      return newHist;
    });
    setHistoryIndex(prev => Math.min(prev + 1, 49));
  }, [getCurrentState, historyIndex]);

  useEffect(() => {
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => {
      saveProject(getCurrentState());
    }, 5000);
    return () => {
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    };
  }, [textLayers, bgType, selectedGradient, solidColor, bgImage, stickers, shapes]);

  const undo = useCallback(() => {
    if (historyIndex <= 0) return;
    isUndoRedo.current = true;
    const newIdx = historyIndex - 1;
    const snap = JSON.parse(history[newIdx]);
    applySnapshot(snap);
    setHistoryIndex(newIdx);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [historyIndex, history]);

  const redo = useCallback(() => {
    if (historyIndex >= history.length - 1) return;
    isUndoRedo.current = true;
    const newIdx = historyIndex + 1;
    const snap = JSON.parse(history[newIdx]);
    applySnapshot(snap);
    setHistoryIndex(newIdx);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [historyIndex, history]);

  const applySnapshot = (snap: any) => {
    if (snap.canvasSize) setCanvasSize(snap.canvasSize);
    setBgType(snap.bgType);
    setSelectedGradient(snap.selectedGradient);
    setSolidColor(snap.solidColor);
    setBgImage(snap.bgImage);
    setTextLayers(snap.textLayers);
    setStickers(snap.stickers || []);
    setShapes(snap.shapes || []);
    setImageLayers(snap.imageLayers || []);
    setOverlayColor(snap.overlayColor || 'transparent');
    setOverlayOpacity(snap.overlayOpacity || 0);
    setBrightnessOverlay(snap.brightnessOverlay || 0);
    setContrastOverlay(snap.contrastOverlay || 0);
    setVignetteEnabled(snap.vignetteEnabled || false);
    setVignetteIntensity(snap.vignetteIntensity || 0.5);
    setNoiseEnabled(snap.noiseEnabled || false);
    setNoiseOpacity(snap.noiseOpacity || 0.15);
  };

  useEffect(() => {
    const dims = getCanvasDimensions(canvasSize);
    let initialText = '';
    if (params.quoteId) {
      const quote = quotes.find(q => q.id === parseInt(params.quoteId || '0'));
      if (quote) initialText = quote[language];
    }
    if (params.backgroundImage) {
      setBgImage(params.backgroundImage);
      setBgType('image');
    }

    if (params.projectId) {
      getRecentProjects().then(projects => {
        const proj = projects.find(p => p.id === params.projectId);
        if (proj) {
          applySnapshot(proj.state);
          if (proj.state.textLayers?.length > 0) {
            setSelectedLayerId(proj.state.textLayers[0].id);
          }
        }
      });
      return;
    }

    const layer = createDefaultLayer(initialText || '', language, dims.w, dims.h);
    setTextLayers([layer]);
    setSelectedLayerId(layer.id);

    if (params.templateId) {
      const tmpl = magicTemplates.find(t => t.id === params.templateId);
      if (tmpl) {
        setTimeout(() => applyTemplate(tmpl, layer.id), 100);
      }
    } else if (params.magic === 'true') {
      setTimeout(() => applyMagic(layer.id), 100);
    }

    const initSnap = JSON.stringify({
      canvasSize,
      bgType: params.backgroundImage ? 'image' : 'gradient',
      selectedGradient: gradientBackgrounds[0],
      solidColor: '#000000',
      bgImage: params.backgroundImage || null,
      textLayers: [layer],
      stickers: [],
      shapes: [],
      imageLayers: [],
      overlayColor: 'transparent',
      overlayOpacity: 0,
      brightnessOverlay: 0,
      contrastOverlay: 0,
      vignetteEnabled: false,
      vignetteIntensity: 0.5,
      noiseEnabled: false,
      noiseOpacity: 0.15,
    });
    setHistory([initSnap]);
    setHistoryIndex(0);

    getRecentProjects().then(p => {
      setRecentProjects(p);
      if (p.length > 0 && !params.quoteId && !params.backgroundImage && !params.magic && !params.templateId) {
        setShowRecoveryModal(true);
      }
    });
  }, []);

  const applyMagic = (layerId?: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    const randomQuote = getRandomQuote();
    const combo = magicCombinations[Math.floor(Math.random() * magicCombinations.length)];
    const gradient = gradientBackgrounds.find(g => g.id === combo.gradientId) || gradientBackgrounds[0];
    setSelectedGradient(gradient);
    setBgType('gradient');
    const font = editorFonts.find(f => f.id === combo.fontId) || editorFonts[0];

    setTextLayers(prev => prev.map(l => {
      if (l.id === (layerId || selectedLayerId)) {
        return {
          ...l,
          text: randomQuote[language],
          font,
          color: combo.textColor,
          fontSize: combo.fontSize,
          position: { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2 },
        };
      }
      return l;
    }));
    saveToHistory();
  };

  const applyTemplate = (tmpl: MagicTemplate, layerId?: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const gradient = gradientBackgrounds.find(g => g.id === tmpl.gradientId) || gradientBackgrounds[0];
    setSelectedGradient(gradient);
    setBgType('gradient');
    const font = editorFonts.find(f => f.id === tmpl.fontId) || editorFonts[0];

    setTextLayers(prev => prev.map(l => {
      if (l.id === (layerId || selectedLayerId)) {
        return {
          ...l,
          font,
          color: tmpl.textColor,
          fontSize: tmpl.fontSize,
          textAlign: tmpl.textAlign,
          letterSpacing: tmpl.letterSpacing,
          lineHeight: tmpl.lineHeight,
          textShadow: tmpl.textShadow,
          shadowColor: tmpl.shadowColor,
          shadowRadius: tmpl.shadowRadius,
          outline: tmpl.outline,
          outlineColor: tmpl.outlineColor,
          outlineWidth: tmpl.outlineWidth,
          glow: tmpl.glow,
          glowColor: tmpl.glowColor,
          opacity: tmpl.opacity,
        };
      }
      return l;
    }));
    saveToHistory();
  };

  const updateSelectedLayer = useCallback((updates: Partial<TextLayer>) => {
    if (!selectedLayerId) return;
    setTextLayers(prev => prev.map(l => l.id === selectedLayerId ? { ...l, ...updates } : l));
  }, [selectedLayerId]);

  const addTextLayer = () => {
    const layer = createDefaultLayer('', language, CANVAS_WIDTH, CANVAS_HEIGHT);
    layer.position = { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 3 + textLayers.length * 40 };
    setTextLayers(prev => [...prev, layer]);
    setSelectedLayerId(layer.id);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    saveToHistory();
  };

  const deleteSelectedLayer = () => {
    if (!selectedLayerId || textLayers.length <= 1) return;
    setTextLayers(prev => prev.filter(l => l.id !== selectedLayerId));
    setSelectedLayerId(textLayers.find(l => l.id !== selectedLayerId)?.id || null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    saveToHistory();
  };

  const duplicateLayer = () => {
    if (!selectedLayer) return;
    const newLayer: TextLayer = {
      ...selectedLayer,
      id: generateId(),
      position: { x: selectedLayer.position.x + 15, y: selectedLayer.position.y + 15 },
    };
    setTextLayers(prev => [...prev, newLayer]);
    setSelectedLayerId(newLayer.id);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    saveToHistory();
  };

  const moveLayerUp = () => {
    if (!selectedLayerId) return;
    setTextLayers(prev => {
      const idx = prev.findIndex(l => l.id === selectedLayerId);
      if (idx >= prev.length - 1) return prev;
      const arr = [...prev];
      [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
      return arr;
    });
  };

  const moveLayerDown = () => {
    if (!selectedLayerId) return;
    setTextLayers(prev => {
      const idx = prev.findIndex(l => l.id === selectedLayerId);
      if (idx <= 0) return prev;
      const arr = [...prev];
      [arr[idx], arr[idx - 1]] = [arr[idx - 1], arr[idx]];
      return arr;
    });
  };

  const addSticker = (icon: string, iconSet: 'Ionicons' | 'MaterialIcons' | 'Feather') => {
    const sticker: StickerItem = {
      id: generateId(),
      icon,
      iconSet,
      color: stickerColor,
      size: 40,
      position: { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2 },
      rotation: 0,
    };
    setStickers(prev => [...prev, sticker]);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    saveToHistory();
  };

  const addShape = (type: ShapeItem['type']) => {
    const shape: ShapeItem = {
      id: generateId(),
      type,
      color: '#FFFFFF',
      width: type === 'line' || type === 'arrow' ? 100 : 80,
      height: type === 'line' || type === 'arrow' ? 4 : type === 'triangle' ? 70 : 80,
      position: { x: CANVAS_WIDTH / 2 - 40, y: CANVAS_HEIGHT / 2 - 40 },
      opacity: 0.8,
      rotation: 0,
      borderWidth: 2,
      filled: true,
    };
    setShapes(prev => [...prev, shape]);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    saveToHistory();
  };

  const addImageLayer = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.9,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const maxSize = CANVAS_WIDTH * 0.6;
      const ratio = (asset.width || 200) / (asset.height || 200);
      let w = maxSize;
      let h = w / ratio;
      if (h > maxSize) {
        h = maxSize;
        w = h * ratio;
      }
      const imgLayer: ImageLayerItem = {
        id: generateId(),
        uri: asset.uri,
        width: w,
        height: h,
        position: { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2 },
        opacity: 1,
        rotation: 0,
      };
      setImageLayers(prev => [...prev, imgLayer]);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      saveToHistory();
    }
  };

  const captureCanvas = async (): Promise<string | null> => {
    try {
      if (viewShotRef.current) {
        const prevSelected = selectedLayerId;
        setSelectedLayerId(null);
        setSelectedStickerId(null);
        setSelectedShapeId(null);
        await new Promise(r => setTimeout(r, 150));
        const uri = await captureRef(viewShotRef, {
          format: 'png',
          quality: 1,
          result: 'tmpfile',
        });
        setSelectedLayerId(prevSelected);
        return uri;
      }
    } catch (err) {
      console.warn('Capture failed:', err);
    }
    return null;
  };

  const handleSave = async () => {
    setIsSaving(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    try {
      if (Platform.OS === 'web') {
        const prevSelected = selectedLayerId;
        setSelectedLayerId(null);
        setSelectedStickerId(null);
        setSelectedShapeId(null);
        await new Promise(r => setTimeout(r, 150));
        try {
          const dataUri = await captureRef(viewShotRef, {
            format: 'png',
            quality: 1,
            result: 'data-uri',
          });
          setSelectedLayerId(prevSelected);
          if (dataUri) {
            const link = document.createElement('a');
            link.download = `artland-poster-${Date.now()}.png`;
            link.href = dataUri;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            await saveProject(getCurrentState());
            showToast(t('saved'), 'success');
            if (!isPremium) saveInterstitial.triggerAd();
          } else {
            showToast(t('saveFailed'), 'error');
          }
        } catch {
          setSelectedLayerId(prevSelected);
          showToast(t('saveFailed'), 'error');
        }
      } else {
        const { status } = await MediaLibrary.requestPermissionsAsync();
        if (status !== 'granted') {
          showToast(t('permissionRequired'), 'error');
          try { Linking.openSettings(); } catch {}
          setIsSaving(false);
          return;
        }
        const uri = await captureCanvas();
        if (uri) {
          await MediaLibrary.saveToLibraryAsync(uri);
          await saveProject(getCurrentState());
          showToast(t('saved'), 'success');
          if (!isPremium) saveInterstitial.triggerAd();
        } else {
          showToast(t('saveFailed'), 'error');
        }
      }
    } catch {
      showToast(t('saveFailed'), 'error');
    }
    setIsSaving(false);
  };

  const handleShareAction = async (targetId: string) => {
    setShowShareModal(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (!isPremium) shareInterstitial.triggerAd();

    if (targetId === 'save_gallery') {
      handleSave();
      return;
    }

    try {
      const uri = await captureCanvas();
      if (!uri) return;

      if (targetId === 'more') {
        await Sharing.shareAsync(uri);
        return;
      }

      if (Platform.OS === 'web') {
        await Sharing.shareAsync(uri);
        return;
      }

      const packageMap: Record<string, string> = {
        fb_post: 'com.facebook.katana',
        fb_story: 'com.facebook.katana',
        insta_story: 'com.instagram.android',
        insta_post: 'com.instagram.android',
        whatsapp: 'com.whatsapp',
        telegram: 'org.telegram.messenger',
        twitter: 'com.twitter.android',
        pinterest: 'com.pinterest',
      };

      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: 'Share via ' + targetId,
      });

    } catch {
      try {
        const uri = await captureCanvas();
        if (uri) await Sharing.shareAsync(uri);
      } catch {}
    }
  };

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [canvasSize.width, canvasSize.height],
      quality: 0.9,
    });
    if (!result.canceled && result.assets[0]) {
      setBgImage(result.assets[0].uri);
      setBgType('image');
      saveToHistory();
    }
  };

  const handleFontSelect = (font: EditorFont) => {
    if (font.premium && !isPremium) {
      setShowAdModal(true);
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateSelectedLayer({ font });
    saveToHistory();
  };

  const renderStickerIcon = (iconName: string, iconSet: string, size: number, color: string) => {
    switch (iconSet) {
      case 'MaterialIcons':
        return <MaterialIcons name={iconName as any} size={size} color={color} />;
      case 'Feather':
        return <Feather name={iconName as any} size={size} color={color} />;
      default:
        return <Ionicons name={iconName as any} size={size} color={color} />;
    }
  };

  const renderShape = (shape: ShapeItem) => {
    const shapeStyle: any = {
      width: shape.width,
      height: shape.height,
      opacity: shape.opacity,
      transform: [{ rotate: `${shape.rotation}deg` }],
    };
    if (shape.type === 'circle') {
      shapeStyle.borderRadius = shape.width / 2;
      if (shape.filled) {
        shapeStyle.backgroundColor = shape.color;
      } else {
        shapeStyle.borderWidth = shape.borderWidth;
        shapeStyle.borderColor = shape.color;
      }
    } else if (shape.type === 'line') {
      shapeStyle.backgroundColor = shape.color;
      shapeStyle.borderRadius = 2;
    } else if (shape.type === 'arrow') {
      return (
        <View style={[shapeStyle, { flexDirection: 'row', alignItems: 'center' }]}>
          <View style={{ flex: 1, height: shape.borderWidth || 3, backgroundColor: shape.color }} />
          <View style={{
            width: 0, height: 0,
            borderTopWidth: 8, borderBottomWidth: 8, borderLeftWidth: 12,
            borderTopColor: 'transparent', borderBottomColor: 'transparent',
            borderLeftColor: shape.color,
          }} />
        </View>
      );
    } else if (shape.type === 'triangle') {
      return (
        <View style={[shapeStyle, { backgroundColor: 'transparent' }]}>
          <View style={{
            width: 0, height: 0,
            borderLeftWidth: shape.width / 2, borderRightWidth: shape.width / 2,
            borderBottomWidth: shape.height,
            borderLeftColor: 'transparent', borderRightColor: 'transparent',
            borderBottomColor: shape.color,
            opacity: shape.opacity,
          }} />
        </View>
      );
    } else if (shape.type === 'diamond') {
      return (
        <View style={[shapeStyle, {
          backgroundColor: shape.filled ? shape.color : 'transparent',
          borderWidth: shape.filled ? 0 : shape.borderWidth,
          borderColor: shape.color,
          borderRadius: 4,
          transform: [{ rotate: '45deg' }],
        }]} />
      );
    } else {
      shapeStyle.borderRadius = 4;
      if (shape.filled) {
        shapeStyle.backgroundColor = shape.color;
      } else {
        shapeStyle.borderWidth = shape.borderWidth;
        shapeStyle.borderColor = shape.color;
      }
    }
    return <View style={shapeStyle} />;
  };

  const renderCanvas = () => {
    const gridLines = showGrid ? (
      <>
        <View style={{ position: 'absolute', left: CANVAS_WIDTH / 3, top: 0, width: 1, height: CANVAS_HEIGHT, backgroundColor: 'rgba(255,255,255,0.2)' }} />
        <View style={{ position: 'absolute', left: (CANVAS_WIDTH / 3) * 2, top: 0, width: 1, height: CANVAS_HEIGHT, backgroundColor: 'rgba(255,255,255,0.2)' }} />
        <View style={{ position: 'absolute', left: 0, top: CANVAS_HEIGHT / 3, width: CANVAS_WIDTH, height: 1, backgroundColor: 'rgba(255,255,255,0.2)' }} />
        <View style={{ position: 'absolute', left: 0, top: (CANVAS_HEIGHT / 3) * 2, width: CANVAS_WIDTH, height: 1, backgroundColor: 'rgba(255,255,255,0.2)' }} />
        <View style={{ position: 'absolute', left: CANVAS_WIDTH / 2, top: 0, width: 1, height: CANVAS_HEIGHT, backgroundColor: 'rgba(255,255,255,0.15)' }} />
        <View style={{ position: 'absolute', left: 0, top: CANVAS_HEIGHT / 2, width: CANVAS_WIDTH, height: 1, backgroundColor: 'rgba(255,255,255,0.15)' }} />
      </>
    ) : null;

    const overlays = (
      <>
        {bgType === 'image' && bgImage && (
          <Image source={{ uri: bgImage }} style={StyleSheet.absoluteFill} contentFit="cover" />
        )}

        {brightnessOverlay !== 0 && (
          <View style={[StyleSheet.absoluteFill, {
            backgroundColor: brightnessOverlay > 0 ? '#FFFFFF' : '#000000',
            opacity: Math.abs(brightnessOverlay),
          }]} />
        )}

        {contrastOverlay !== 0 && (
          <View style={[StyleSheet.absoluteFill, {
            backgroundColor: contrastOverlay > 0 ? 'rgba(128,128,128,0.1)' : 'rgba(128,128,128,0.3)',
            opacity: Math.abs(contrastOverlay),
          }]} />
        )}

        {overlayColor !== 'transparent' && overlayOpacity > 0 && (
          <View style={[StyleSheet.absoluteFill, {
            backgroundColor: overlayColor.replace(/[0-9a-f]{2}$/i, ''),
            opacity: overlayOpacity,
          }]} />
        )}

        {vignetteEnabled && (
          <View style={[StyleSheet.absoluteFill, {
            borderRadius: CANVAS_WIDTH / 2,
            borderWidth: CANVAS_WIDTH * vignetteIntensity * 0.3,
            borderColor: 'rgba(0,0,0,0.7)',
          }]} pointerEvents="none" />
        )}

        {noiseEnabled && (
          <View style={[StyleSheet.absoluteFill, {
            backgroundColor: 'rgba(128,128,128,' + noiseOpacity + ')',
          }]} pointerEvents="none" />
        )}

        {activeFilter.id !== 'none' && (
          <View style={[StyleSheet.absoluteFill, {
            backgroundColor: activeFilter.overlay,
            opacity: activeFilter.opacity,
          }]} pointerEvents="none" />
        )}

        {activeFrame.id !== 'none' && activeFrame.id !== 'polaroid' && (
          <View style={[StyleSheet.absoluteFill, {
            borderWidth: activeFrame.borderWidth,
            borderColor: activeFrame.borderColor,
            borderRadius: activeFrame.borderRadius,
          }]} pointerEvents="none" />
        )}
        {activeFrame.id === 'polaroid' && (
          <View style={[StyleSheet.absoluteFill, {
            borderTopWidth: 12, borderLeftWidth: 12, borderRightWidth: 12, borderBottomWidth: 40,
            borderColor: '#FFFFFF',
          }]} pointerEvents="none" />
        )}
        {activeFrame.id === 'double-white' && (
          <View style={[StyleSheet.absoluteFill, {
            borderWidth: 1, borderColor: '#FFFFFF',
            margin: activeFrame.padding,
          }]} pointerEvents="none" />
        )}

        {imageLayers.map(img => (
          <DraggableItem
            key={img.id}
            position={img.position}
            canvasWidth={CANVAS_WIDTH}
            canvasHeight={CANVAS_HEIGHT}
            onPositionChange={pos => setImageLayers(prev => prev.map(i => i.id === img.id ? { ...i, position: pos } : i))}
            onPinchResize={(scale) => {
              setImageLayers(prev => prev.map(i => i.id === img.id ? {
                ...i,
                width: Math.max(20, Math.round(i.width * scale)),
                height: Math.max(20, Math.round(i.height * scale)),
              } : i));
            }}
          >
            <Image
              source={{ uri: img.uri }}
              style={{
                width: img.width, height: img.height,
                opacity: img.opacity,
                transform: [{ rotate: `${img.rotation}deg` }],
              }}
              contentFit="cover"
            />
          </DraggableItem>
        ))}

        {shapes.map(shape => (
          <DraggableItem
            key={shape.id}
            position={shape.position}
            canvasWidth={CANVAS_WIDTH}
            canvasHeight={CANVAS_HEIGHT}
            selected={selectedShapeId === shape.id}
            onPositionChange={pos => setShapes(prev => prev.map(s => s.id === shape.id ? { ...s, position: pos } : s))}
            onTap={() => {
              setSelectedShapeId(shape.id);
              setSelectedLayerId(null);
              setSelectedStickerId(null);
            }}
            onDoubleTap={() => {
              setSelectedShapeId(shape.id);
              setSelectedLayerId(null);
              setSelectedStickerId(null);
            }}
            onPinchResize={(scale) => {
              setShapes(prev => prev.map(s => s.id === shape.id ? {
                ...s,
                width: Math.max(10, Math.round(s.width * scale)),
                height: Math.max(10, Math.round(s.height * scale)),
              } : s));
            }}
          >
            <View style={[
              selectedShapeId === shape.id && { borderWidth: 1, borderColor: '#0891B2', borderStyle: 'dashed', borderRadius: 4, padding: 2 },
            ]}>
              {renderShape(shape)}
            </View>
          </DraggableItem>
        ))}

        {textLayers.filter(l => l.visible).map(layer => (
          <DraggableItem
            key={layer.id}
            position={layer.position}
            canvasWidth={CANVAS_WIDTH}
            canvasHeight={CANVAS_HEIGHT}
            disabled={layer.locked}
            onPositionChange={pos => {
              setTextLayers(prev => prev.map(l => l.id === layer.id ? { ...l, position: pos } : l));
            }}
            onTap={() => {
              setSelectedLayerId(layer.id);
              setSelectedStickerId(null);
              setSelectedShapeId(null);
            }}
            onDoubleTap={() => {
              setSelectedLayerId(layer.id);
              setSelectedStickerId(null);
              setSelectedShapeId(null);
              setActiveBottomTool('text');
              setActiveSubTool('edit');
            }}
            onPinchResize={(scale) => {
              setTextLayers(prev => prev.map(l => l.id === layer.id ? { ...l, fontSize: Math.max(8, Math.min(120, Math.round(l.fontSize * scale))) } : l));
            }}
          >
            <View style={[
              { padding: 4, maxWidth: CANVAS_WIDTH - 20 },
              selectedLayerId === layer.id && { borderWidth: 1, borderColor: '#0891B2', borderStyle: 'dashed', borderRadius: 4 },
            ]}>
              <Text style={{
                color: layer.gradientText ? 'transparent' : layer.color,
                fontSize: layer.fontSize,
                fontFamily: layer.font.family,
                textAlign: layer.textAlign,
                letterSpacing: layer.letterSpacing,
                lineHeight: layer.fontSize * layer.lineHeight,
                opacity: layer.opacity,
                transform: [
                  { rotate: `${layer.rotation}deg` },
                  { scaleX: layer.flipH ? -1 : 1 },
                  { scaleY: layer.flipV ? -1 : 1 },
                ],
                textShadowColor: layer.glow ? layer.glowColor : (layer.textShadow ? layer.shadowColor : 'transparent'),
                textShadowOffset: { width: layer.glow ? 0 : 1, height: layer.glow ? 0 : 1 },
                textShadowRadius: layer.glow ? 15 : (layer.textShadow ? layer.shadowRadius : 0),
              }}>
                {layer.text || t('tapToEdit')}
              </Text>
              {layer.gradientText && layer.text ? (
                <LinearGradient
                  colors={layer.gradientColors as [string, string, ...string[]]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{ position: 'absolute', top: 4, left: 4, right: 4, bottom: 4 }}
                >
                  <Text style={{
                    fontSize: layer.fontSize,
                    fontFamily: layer.font.family,
                    textAlign: layer.textAlign,
                    letterSpacing: layer.letterSpacing,
                    lineHeight: layer.fontSize * layer.lineHeight,
                    opacity: 0,
                    transform: [
                      { rotate: `${layer.rotation}deg` },
                      { scaleX: layer.flipH ? -1 : 1 },
                      { scaleY: layer.flipV ? -1 : 1 },
                    ],
                  }}>
                    {layer.text}
                  </Text>
                </LinearGradient>
              ) : null}
              {layer.outline && layer.text ? (
                <Text style={{
                  position: 'absolute',
                  top: 4,
                  left: 4,
                  color: 'transparent',
                  fontSize: layer.fontSize,
                  fontFamily: layer.font.family,
                  textAlign: layer.textAlign,
                  letterSpacing: layer.letterSpacing,
                  lineHeight: layer.fontSize * layer.lineHeight,
                  textShadowColor: layer.outlineColor,
                  textShadowOffset: { width: 0, height: 0 },
                  textShadowRadius: layer.outlineWidth * 2,
                  opacity: layer.opacity,
                  maxWidth: CANVAS_WIDTH - 28,
                  transform: [
                    { rotate: `${layer.rotation}deg` },
                    { scaleX: layer.flipH ? -1 : 1 },
                    { scaleY: layer.flipV ? -1 : 1 },
                  ],
                }}>
                  {layer.text}
                </Text>
              ) : null}
            </View>
          </DraggableItem>
        ))}

        {stickers.map(sticker => (
          <DraggableItem
            key={sticker.id}
            position={sticker.position}
            canvasWidth={CANVAS_WIDTH}
            canvasHeight={CANVAS_HEIGHT}
            selected={selectedStickerId === sticker.id}
            onPositionChange={pos => setStickers(prev => prev.map(s => s.id === sticker.id ? { ...s, position: pos } : s))}
            onTap={() => {
              setSelectedStickerId(sticker.id);
              setSelectedLayerId(null);
              setSelectedShapeId(null);
            }}
            onDoubleTap={() => {
              setSelectedStickerId(sticker.id);
              setSelectedLayerId(null);
              setSelectedShapeId(null);
            }}
            onPinchResize={(scale) => {
              setStickers(prev => prev.map(s => s.id === sticker.id ? { ...s, size: Math.max(16, Math.min(120, Math.round(s.size * scale))) } : s));
            }}
          >
            <View style={[
              { transform: [{ rotate: `${sticker.rotation}deg` }], padding: 4 },
              selectedStickerId === sticker.id && { borderWidth: 1, borderColor: '#0891B2', borderStyle: 'dashed', borderRadius: 4 },
            ]}>
              {renderStickerIcon(sticker.icon, sticker.iconSet, sticker.size, sticker.color)}
            </View>
          </DraggableItem>
        ))}

        {gridLines}
      </>
    );

    const handleCanvasBgPress = () => {
      setSelectedLayerId(null);
      setSelectedStickerId(null);
      setSelectedShapeId(null);
    };

    if (bgType === 'gradient') {
      return (
        <Pressable onPress={handleCanvasBgPress}>
          <LinearGradient
            colors={selectedGradient.colors as [string, string, ...string[]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.canvas, { width: CANVAS_WIDTH, height: CANVAS_HEIGHT }]}
          >
            {overlays}
          </LinearGradient>
        </Pressable>
      );
    }

    return (
      <Pressable onPress={handleCanvasBgPress}>
        <View style={[styles.canvas, { width: CANVAS_WIDTH, height: CANVAS_HEIGHT, backgroundColor: bgType === 'solid' ? solidColor : '#000' }]}>
          {overlays}
        </View>
      </Pressable>
    );
  };

  const renderBackgroundTab = () => (
    <ScrollView showsVerticalScrollIndicator={false} style={styles.toolContent}>
      <Text style={[styles.toolLabel, { color: colors.textSecondary }]}>{t('gradients')}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bgRow}>
        {gradientBackgrounds.map(bg => (
          <Pressable
            key={bg.id}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setSelectedGradient(bg); setBgType('gradient'); saveToHistory();
            }}
            style={[styles.bgItem, selectedGradient.id === bg.id && bgType === 'gradient' && styles.bgItemSelected]}
          >
            <LinearGradient colors={bg.colors as [string, string, ...string[]]} style={styles.bgPreview} />
          </Pressable>
        ))}
      </ScrollView>
      <Text style={[styles.toolLabel, { color: colors.textSecondary, marginTop: 12 }]}>{t('solids')}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bgRow}>
        {solidBackgrounds.map(bg => (
          <Pressable
            key={bg.id}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setSolidColor(bg.color); setBgType('solid'); saveToHistory();
            }}
            style={[styles.bgItem, solidColor === bg.color && bgType === 'solid' && styles.bgItemSelected]}
          >
            <View style={[styles.bgPreview, { backgroundColor: bg.color }]} />
          </Pressable>
        ))}
      </ScrollView>
      <Pressable onPress={handlePickImage} style={[styles.galleryBtn, { backgroundColor: colors.primary }]}>
        <Ionicons name="image" size={18} color="#fff" />
        <Text style={styles.galleryBtnText}>{t('gallery')}</Text>
      </Pressable>
      <View style={{ height: 20 }} />
    </ScrollView>
  );

  const renderTextTab = () => (
    <ScrollView showsVerticalScrollIndicator={false} style={styles.toolContent}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <Text style={[styles.toolLabel, { color: colors.textSecondary, marginBottom: 0 }]}>{t('layers')} ({textLayers.length})</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable onPress={addTextLayer} style={[styles.smallBtn, { backgroundColor: colors.primary }]}>
            <Ionicons name="add" size={16} color="#fff" />
          </Pressable>
          <Pressable onPress={duplicateLayer} style={[styles.smallBtn, { backgroundColor: '#8B5CF6' }]}>
            <Ionicons name="copy-outline" size={14} color="#fff" />
          </Pressable>
          {textLayers.length > 1 && (
            <Pressable onPress={deleteSelectedLayer} style={[styles.smallBtn, { backgroundColor: colors.error }]}>
              <Ionicons name="trash" size={14} color="#fff" />
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginBottom: 12 }}>
        {textLayers.map((layer, idx) => (
          <Pressable
            key={layer.id}
            onPress={() => setSelectedLayerId(layer.id)}
            style={[styles.layerChip, {
              backgroundColor: selectedLayerId === layer.id ? colors.primaryLight : colors.inputBg,
              borderColor: selectedLayerId === layer.id ? colors.primary : colors.border,
            }]}
          >
            <Text style={{ fontSize: 12, fontFamily: 'Inter_600SemiBold', color: selectedLayerId === layer.id ? colors.primary : colors.text }}>
              {layer.text ? layer.text.substring(0, 12) + (layer.text.length > 12 ? '...' : '') : `Layer ${idx + 1}`}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {selectedLayer && (
        <>
          <TextInput
            style={[styles.textEditor, { color: colors.text, backgroundColor: colors.inputBg, borderColor: colors.border, fontFamily: 'Inter_400Regular' }]}
            multiline
            value={selectedLayer.text}
            onChangeText={text => { updateSelectedLayer({ text }); }}
            onEndEditing={saveToHistory}
            placeholder={t('enterText')}
            placeholderTextColor={colors.textTertiary}
          />

          <Text style={[styles.toolLabel, { color: colors.textSecondary, marginTop: 12 }]}>{t('alignment')}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['left', 'center', 'right'] as const).map(align => (
              <Pressable
                key={align}
                onPress={() => { updateSelectedLayer({ textAlign: align }); saveToHistory(); }}
                style={[styles.alignBtn, { backgroundColor: selectedLayer.textAlign === align ? colors.primaryLight : colors.inputBg }]}
              >
                <Ionicons
                  name={align === 'left' ? 'reorder-three' : align === 'center' ? 'menu' : 'reorder-four'}
                  size={20}
                  color={selectedLayer.textAlign === align ? colors.primary : colors.textSecondary}
                />
              </Pressable>
            ))}
          </View>

          <Text style={[styles.toolLabel, { color: colors.textSecondary, marginTop: 12 }]}>{t('letterSpacing')}: {selectedLayer.letterSpacing.toFixed(1)}</Text>
          <CustomSlider value={selectedLayer.letterSpacing} min={0} max={10} step={0.5} onValueChange={v => updateSelectedLayer({ letterSpacing: v })} trackColor={colors.primary} thumbColor={colors.primary} />

          <Text style={[styles.toolLabel, { color: colors.textSecondary, marginTop: 8 }]}>{t('lineHeight')}: {selectedLayer.lineHeight.toFixed(1)}</Text>
          <CustomSlider value={selectedLayer.lineHeight} min={1} max={3} step={0.1} onValueChange={v => updateSelectedLayer({ lineHeight: v })} trackColor={colors.primary} thumbColor={colors.primary} />

          <Text style={[styles.toolLabel, { color: colors.textSecondary, marginTop: 8 }]}>Rotation: {selectedLayer.rotation}°</Text>
          <CustomSlider value={selectedLayer.rotation} min={-180} max={180} step={1} onValueChange={v => updateSelectedLayer({ rotation: v })} trackColor={colors.primary} thumbColor={colors.primary} />
        </>
      )}
      <View style={{ height: 20 }} />
    </ScrollView>
  );

  const renderEffectsTab = () => {
    if (!selectedLayer) {
      return (
        <View style={[styles.toolContent, { alignItems: 'center', justifyContent: 'center', paddingTop: 40 }]}>
          <Text style={{ color: colors.textSecondary, fontFamily: 'Inter_400Regular' }}>Select a text layer first</Text>
        </View>
      );
    }
    return (
      <ScrollView showsVerticalScrollIndicator={false} style={styles.toolContent}>
        <Text style={[styles.toolLabel, { color: colors.textSecondary }]}>{t('opacity')}: {selectedLayer.opacity.toFixed(1)}</Text>
        <CustomSlider value={selectedLayer.opacity} min={0.1} max={1} step={0.05} onValueChange={v => updateSelectedLayer({ opacity: v })} trackColor={colors.primary} thumbColor={colors.primary} />

        <View style={styles.effectRow}>
          <Text style={[styles.toolLabel, { color: colors.textSecondary, flex: 1, marginBottom: 0 }]}>{t('textShadow')}</Text>
          <Pressable
            onPress={() => { updateSelectedLayer({ textShadow: !selectedLayer.textShadow }); saveToHistory(); }}
            style={[styles.togglePill, { backgroundColor: selectedLayer.textShadow ? colors.primary : colors.inputBg }]}
          >
            <View style={[styles.toggleDot, { transform: [{ translateX: selectedLayer.textShadow ? 16 : 0 }], backgroundColor: '#fff' }]} />
          </Pressable>
        </View>
        {selectedLayer.textShadow && (
          <>
            <Text style={[styles.subLabel, { color: colors.textTertiary }]}>{t('shadow')} Radius: {selectedLayer.shadowRadius}</Text>
            <CustomSlider value={selectedLayer.shadowRadius} min={0} max={20} step={1} onValueChange={v => updateSelectedLayer({ shadowRadius: v })} trackColor={colors.primary} thumbColor={colors.primary} />
            <Text style={[styles.subLabel, { color: colors.textTertiary }]}>{t('shadow')} Color</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bgRow}>
              {['rgba(0,0,0,0.6)', '#000000', '#FF0000', '#00FF00', '#0000FF', '#FFD700', '#FF00FF', '#00FFFF'].map(c => (
                <Pressable key={c} onPress={() => { updateSelectedLayer({ shadowColor: c }); saveToHistory(); }}
                  style={[styles.miniColor, { backgroundColor: c }, selectedLayer.shadowColor === c && styles.miniColorSelected]}
                />
              ))}
            </ScrollView>
          </>
        )}

        <View style={[styles.effectRow, { marginTop: 16 }]}>
          <Text style={[styles.toolLabel, { color: colors.textSecondary, flex: 1, marginBottom: 0 }]}>{t('outline')}</Text>
          <Pressable
            onPress={() => { updateSelectedLayer({ outline: !selectedLayer.outline }); saveToHistory(); }}
            style={[styles.togglePill, { backgroundColor: selectedLayer.outline ? colors.primary : colors.inputBg }]}
          >
            <View style={[styles.toggleDot, { transform: [{ translateX: selectedLayer.outline ? 16 : 0 }], backgroundColor: '#fff' }]} />
          </Pressable>
        </View>
        {selectedLayer.outline && (
          <>
            <Text style={[styles.subLabel, { color: colors.textTertiary }]}>{t('outline')} Width: {selectedLayer.outlineWidth}</Text>
            <CustomSlider value={selectedLayer.outlineWidth} min={1} max={5} step={0.5} onValueChange={v => updateSelectedLayer({ outlineWidth: v })} trackColor={colors.primary} thumbColor={colors.primary} />
            <Text style={[styles.subLabel, { color: colors.textTertiary }]}>{t('outline')} Color</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bgRow}>
              {['#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF', '#FFD700', '#FF00FF', '#00FFFF', '#B8860B'].map(c => (
                <Pressable key={c} onPress={() => { updateSelectedLayer({ outlineColor: c }); saveToHistory(); }}
                  style={[styles.miniColor, { backgroundColor: c }, selectedLayer.outlineColor === c && styles.miniColorSelected]}
                />
              ))}
            </ScrollView>
          </>
        )}

        <View style={[styles.effectRow, { marginTop: 16 }]}>
          <Text style={[styles.toolLabel, { color: colors.textSecondary, flex: 1, marginBottom: 0 }]}>{t('glow')}</Text>
          <Pressable
            onPress={() => { updateSelectedLayer({ glow: !selectedLayer.glow }); saveToHistory(); }}
            style={[styles.togglePill, { backgroundColor: selectedLayer.glow ? colors.primary : colors.inputBg }]}
          >
            <View style={[styles.toggleDot, { transform: [{ translateX: selectedLayer.glow ? 16 : 0 }], backgroundColor: '#fff' }]} />
          </Pressable>
        </View>
        {selectedLayer.glow && (
          <>
            <Text style={[styles.subLabel, { color: colors.textTertiary }]}>{t('glow')} Color</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bgRow}>
              {['#FFFFFF', '#00FF41', '#FF00FF', '#00BFFF', '#FFD700', '#FF69B4', '#00FFFF', '#FF4500', '#39FF14'].map(c => (
                <Pressable key={c} onPress={() => { updateSelectedLayer({ glowColor: c }); saveToHistory(); }}
                  style={[styles.miniColor, { backgroundColor: c }, selectedLayer.glowColor === c && styles.miniColorSelected]}
                />
              ))}
            </ScrollView>
          </>
        )}
        <View style={{ height: 20 }} />
      </ScrollView>
    );
  };

  const renderFontTab = () => (
    <FlatList
      data={editorFonts.filter(f => f.language === 'all' || f.language === language)}
      keyExtractor={item => item.id}
      renderItem={({ item }) => (
        <Pressable
          onPress={() => handleFontSelect(item)}
          style={[
            styles.fontItem,
            { borderBottomColor: colors.border },
            selectedLayer?.font.id === item.id && { backgroundColor: colors.primaryLight },
          ]}
        >
          <Text style={[styles.fontPreview, { color: colors.text, fontFamily: item.family }]} numberOfLines={1}>
            {item.name}
          </Text>
          <View style={styles.fontMeta}>
            {item.premium && (
              <View style={[styles.proBadge, { backgroundColor: '#F59E0B20' }]}>
                <Ionicons name="lock-closed" size={10} color="#F59E0B" />
                <Text style={styles.proText}>PRO</Text>
              </View>
            )}
            {selectedLayer?.font.id === item.id && <Ionicons name="checkmark-circle" size={20} color={colors.primary} />}
          </View>
        </Pressable>
      )}
      style={styles.toolContent}
      showsVerticalScrollIndicator={false}
      scrollEnabled={true}
    />
  );

  const renderColorTab = () => (
    <View style={styles.toolContent}>
      <View style={styles.colorGrid}>
        {textColors.map(color => (
          <Pressable
            key={color}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              updateSelectedLayer({ color });
              saveToHistory();
            }}
            style={[
              styles.colorItem,
              { backgroundColor: color, borderColor: color === '#FFFFFF' ? '#ddd' : color },
              selectedLayer?.color === color && styles.colorItemSelected,
            ]}
          >
            {selectedLayer?.color === color && (
              <Ionicons name="checkmark" size={16} color={color === '#FFFFFF' || color === '#FFEB3B' || color === '#CDDC39' || color === '#FFD700' || color === '#F0E68C' ? '#000' : '#fff'} />
            )}
          </Pressable>
        ))}
      </View>
    </View>
  );

  const renderSizeTab = () => (
    <View style={styles.toolContent}>
      <Text style={[styles.sizeLabel, { color: colors.text }]}>{selectedLayer?.fontSize || 24}px</Text>
      <View style={styles.sizeControls}>
        <Pressable
          onPress={() => { updateSelectedLayer({ fontSize: Math.max(8, (selectedLayer?.fontSize || 24) - 2) }); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); saveToHistory(); }}
          style={[styles.sizeBtn, { backgroundColor: colors.inputBg }]}
        >
          <Feather name="minus" size={20} color={colors.text} />
        </Pressable>
        <View style={styles.sizeBar}>
          {[10, 14, 18, 22, 26, 30, 34, 38, 42, 48].map(size => (
            <Pressable
              key={size}
              onPress={() => { updateSelectedLayer({ fontSize: size }); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); saveToHistory(); }}
              style={[styles.sizeDot, { backgroundColor: (selectedLayer?.fontSize || 24) === size ? colors.primary : colors.border }]}
            />
          ))}
        </View>
        <Pressable
          onPress={() => { updateSelectedLayer({ fontSize: Math.min(120, (selectedLayer?.fontSize || 24) + 2) }); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); saveToHistory(); }}
          style={[styles.sizeBtn, { backgroundColor: colors.inputBg }]}
        >
          <Feather name="plus" size={20} color={colors.text} />
        </Pressable>
      </View>
      <CustomSlider value={selectedLayer?.fontSize || 24} min={8} max={120} step={1} onValueChange={v => { updateSelectedLayer({ fontSize: v }); }} trackColor={colors.primary} thumbColor={colors.primary} />
    </View>
  );

  const renderStickersTab = () => (
    <ScrollView showsVerticalScrollIndicator={false} style={styles.toolContent}>
      <Pressable onPress={addImageLayer} style={[styles.galleryBtn, { backgroundColor: '#8B5CF6', marginBottom: 12 }]}>
        <Ionicons name="image-outline" size={18} color="#fff" />
        <Text style={styles.galleryBtnText}>Import Image</Text>
      </Pressable>

      <Text style={[styles.toolLabel, { color: colors.textSecondary }]}>Sticker Color</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.bgRow, { marginBottom: 12 }]}>
        {['#FFFFFF', '#000000', '#FF0000', '#00FF00', '#0000FF', '#FFD700', '#FF69B4', '#00FFFF', '#FF4500', '#9C27B0'].map(c => (
          <Pressable key={c} onPress={() => setStickerColor(c)}
            style={[styles.miniColor, { backgroundColor: c }, stickerColor === c && styles.miniColorSelected]}
          />
        ))}
      </ScrollView>
      <Text style={[styles.toolLabel, { color: colors.textSecondary }]}>Icons</Text>
      <View style={styles.stickerGrid}>
        {STICKER_ICONS.map((s, i) => (
          <Pressable
            key={i}
            onPress={() => addSticker(s.icon, s.set)}
            style={[styles.stickerItem, { backgroundColor: colors.inputBg }]}
          >
            {renderStickerIcon(s.icon, s.set, 24, colors.text)}
          </Pressable>
        ))}
      </View>
      {(stickers.length > 0 || imageLayers.length > 0) && (
        <>
          <Text style={[styles.toolLabel, { color: colors.textSecondary, marginTop: 12 }]}>Clear</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {stickers.length > 0 && (
              <Pressable
                onPress={() => { setStickers([]); saveToHistory(); }}
                style={[styles.galleryBtn, { backgroundColor: colors.error, flex: 1 }]}
              >
                <Ionicons name="trash" size={16} color="#fff" />
                <Text style={styles.galleryBtnText}>{t('stickers')}</Text>
              </Pressable>
            )}
            {imageLayers.length > 0 && (
              <Pressable
                onPress={() => { setImageLayers([]); saveToHistory(); }}
                style={[styles.galleryBtn, { backgroundColor: colors.error, flex: 1 }]}
              >
                <Ionicons name="trash" size={16} color="#fff" />
                <Text style={styles.galleryBtnText}>Images</Text>
              </Pressable>
            )}
          </View>
        </>
      )}
      <View style={{ height: 20 }} />
    </ScrollView>
  );

  const renderShapesTab = () => (
    <ScrollView showsVerticalScrollIndicator={false} style={styles.toolContent}>
      <Text style={[styles.toolLabel, { color: colors.textSecondary }]}>{t('shapes')}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
        <Pressable onPress={() => addShape('rectangle')} style={[styles.shapeBtn, { backgroundColor: colors.inputBg }]}>
          <View style={{ width: 28, height: 20, borderWidth: 2, borderColor: colors.text, borderRadius: 3 }} />
          <Text style={{ fontSize: 10, fontFamily: 'Inter_600SemiBold', color: colors.textSecondary, marginTop: 3 }}>{t('rectangle')}</Text>
        </Pressable>
        <Pressable onPress={() => addShape('circle')} style={[styles.shapeBtn, { backgroundColor: colors.inputBg }]}>
          <View style={{ width: 24, height: 24, borderWidth: 2, borderColor: colors.text, borderRadius: 12 }} />
          <Text style={{ fontSize: 10, fontFamily: 'Inter_600SemiBold', color: colors.textSecondary, marginTop: 3 }}>{t('circle')}</Text>
        </Pressable>
        <Pressable onPress={() => addShape('line')} style={[styles.shapeBtn, { backgroundColor: colors.inputBg }]}>
          <View style={{ width: 28, height: 3, backgroundColor: colors.text, borderRadius: 1 }} />
          <Text style={{ fontSize: 10, fontFamily: 'Inter_600SemiBold', color: colors.textSecondary, marginTop: 3 }}>{t('line')}</Text>
        </Pressable>
        <Pressable onPress={() => addShape('arrow')} style={[styles.shapeBtn, { backgroundColor: colors.inputBg }]}>
          <Ionicons name="arrow-forward" size={22} color={colors.text} />
          <Text style={{ fontSize: 10, fontFamily: 'Inter_600SemiBold', color: colors.textSecondary, marginTop: 3 }}>Arrow</Text>
        </Pressable>
        <Pressable onPress={() => addShape('triangle')} style={[styles.shapeBtn, { backgroundColor: colors.inputBg }]}>
          <View style={{ width: 0, height: 0, borderLeftWidth: 12, borderRightWidth: 12, borderBottomWidth: 20, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: colors.text }} />
          <Text style={{ fontSize: 10, fontFamily: 'Inter_600SemiBold', color: colors.textSecondary, marginTop: 3 }}>Triangle</Text>
        </Pressable>
        <Pressable onPress={() => addShape('diamond')} style={[styles.shapeBtn, { backgroundColor: colors.inputBg }]}>
          <View style={{ width: 18, height: 18, borderWidth: 2, borderColor: colors.text, borderRadius: 2, transform: [{ rotate: '45deg' }] }} />
          <Text style={{ fontSize: 10, fontFamily: 'Inter_600SemiBold', color: colors.textSecondary, marginTop: 3 }}>Diamond</Text>
        </Pressable>
      </View>

      {shapes.length > 0 && (() => {
        const activeShape = shapes.find(s => s.id === selectedShapeId) || shapes[shapes.length - 1];
        const activeShapeId = activeShape?.id;
        return (
        <>
          {!selectedShapeId && shapes.length > 0 && (
            <Text style={{ fontSize: 11, fontFamily: 'Inter_400Regular', color: colors.textTertiary, marginBottom: 8 }}>
              Tap a shape on canvas to select it
            </Text>
          )}
          <Text style={[styles.toolLabel, { color: colors.textSecondary }]}>{t('color')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.bgRow, { marginBottom: 12 }]}>
            {['#FFFFFF', '#000000', '#FF0000', '#00FF00', '#0000FF', '#FFD700', '#FF69B4', '#00FFFF', '#FF4500', '#9C27B0'].map(c => (
              <Pressable key={c} onPress={() => {
                setShapes(prev => prev.map(s => s.id === activeShapeId ? { ...s, color: c } : s));
                saveToHistory();
              }}
                style={[styles.miniColor, { backgroundColor: c }, activeShape?.color === c && styles.miniColorSelected]}
              />
            ))}
          </ScrollView>

          <View style={styles.effectRow}>
            <Text style={[styles.toolLabel, { color: colors.textSecondary, flex: 1, marginBottom: 0 }]}>Filled</Text>
            <Pressable
              onPress={() => {
                setShapes(prev => prev.map(s => s.id === activeShapeId ? { ...s, filled: !s.filled } : s));
                saveToHistory();
              }}
              style={[styles.togglePill, { backgroundColor: activeShape?.filled ? colors.primary : colors.inputBg }]}
            >
              <View style={[styles.toggleDot, { transform: [{ translateX: activeShape?.filled ? 16 : 0 }], backgroundColor: '#fff' }]} />
            </Pressable>
          </View>

          <Text style={[styles.toolLabel, { color: colors.textSecondary, marginTop: 8 }]}>{t('opacity')}</Text>
          <CustomSlider
            value={activeShape?.opacity || 0.8}
            min={0.1} max={1} step={0.05}
            onValueChange={v => setShapes(prev => prev.map(s => s.id === activeShapeId ? { ...s, opacity: v } : s))}
            trackColor={colors.primary} thumbColor={colors.primary}
          />

          <Text style={[styles.toolLabel, { color: colors.textSecondary, marginTop: 8 }]}>Rotation: {activeShape?.rotation || 0}°</Text>
          <CustomSlider
            value={activeShape?.rotation || 0}
            min={-180} max={180} step={1}
            onValueChange={v => setShapes(prev => prev.map(s => s.id === activeShapeId ? { ...s, rotation: v } : s))}
            trackColor={colors.primary} thumbColor={colors.primary}
          />

          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            {selectedShapeId && (
              <Pressable
                onPress={() => {
                  setShapes(prev => prev.filter(s => s.id !== selectedShapeId));
                  setSelectedShapeId(null);
                  saveToHistory();
                }}
                style={[styles.galleryBtn, { backgroundColor: colors.error, flex: 1 }]}
              >
                <Ionicons name="trash" size={16} color="#fff" />
                <Text style={styles.galleryBtnText}>Delete</Text>
              </Pressable>
            )}
            <Pressable
              onPress={() => { setShapes([]); setSelectedShapeId(null); saveToHistory(); }}
              style={[styles.galleryBtn, { backgroundColor: colors.error, flex: 1 }]}
            >
              <Ionicons name="trash" size={16} color="#fff" />
              <Text style={styles.galleryBtnText}>Clear All</Text>
            </Pressable>
          </View>
        </>
        );
      })()}
      <View style={{ height: 20 }} />
    </ScrollView>
  );

  const renderCanvasTab = () => (
    <ScrollView showsVerticalScrollIndicator={false} style={styles.toolContent}>
      <Text style={[styles.toolLabel, { color: colors.textSecondary }]}>Canvas Size</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
        {CANVAS_SIZES.map((size, i) => (
          <Pressable
            key={i}
            onPress={() => { setCanvasSize(size); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); saveToHistory(); }}
            style={[styles.canvasSizeBtn, {
              backgroundColor: canvasSize.label === size.label ? colors.primaryLight : colors.inputBg,
              borderColor: canvasSize.label === size.label ? colors.primary : colors.border,
            }]}
          >
            <Text style={{ fontSize: 11, fontFamily: 'Inter_600SemiBold', color: canvasSize.label === size.label ? colors.primary : colors.text }}>{size.label}</Text>
            <Text style={{ fontSize: 9, fontFamily: 'Inter_400Regular', color: colors.textTertiary }}>{size.width}x{size.height}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.effectRow}>
        <Text style={[styles.toolLabel, { color: colors.textSecondary, flex: 1, marginBottom: 0 }]}>Grid Lines</Text>
        <Pressable
          onPress={() => setShowGrid(!showGrid)}
          style={[styles.togglePill, { backgroundColor: showGrid ? colors.primary : colors.inputBg }]}
        >
          <View style={[styles.toggleDot, { transform: [{ translateX: showGrid ? 16 : 0 }], backgroundColor: '#fff' }]} />
        </Pressable>
      </View>

      <Text style={[styles.toolLabel, { color: colors.textSecondary, marginTop: 16 }]}>{t('brightness')}: {(brightnessOverlay * 100).toFixed(0)}%</Text>
      <CustomSlider value={brightnessOverlay} min={-0.5} max={0.5} step={0.05} onValueChange={v => { setBrightnessOverlay(v); }} trackColor={colors.primary} thumbColor={colors.primary} />

      <Text style={[styles.toolLabel, { color: colors.textSecondary, marginTop: 8 }]}>Contrast: {(contrastOverlay * 100).toFixed(0)}%</Text>
      <CustomSlider value={contrastOverlay} min={-0.5} max={0.5} step={0.05} onValueChange={v => { setContrastOverlay(v); }} trackColor={colors.primary} thumbColor={colors.primary} />

      <View style={[styles.effectRow, { marginTop: 12 }]}>
        <Text style={[styles.toolLabel, { color: colors.textSecondary, flex: 1, marginBottom: 0 }]}>Vignette</Text>
        <Pressable
          onPress={() => { setVignetteEnabled(!vignetteEnabled); }}
          style={[styles.togglePill, { backgroundColor: vignetteEnabled ? colors.primary : colors.inputBg }]}
        >
          <View style={[styles.toggleDot, { transform: [{ translateX: vignetteEnabled ? 16 : 0 }], backgroundColor: '#fff' }]} />
        </Pressable>
      </View>
      {vignetteEnabled && (
        <>
          <Text style={[styles.subLabel, { color: colors.textTertiary }]}>Intensity: {(vignetteIntensity * 100).toFixed(0)}%</Text>
          <CustomSlider value={vignetteIntensity} min={0.1} max={1} step={0.05} onValueChange={setVignetteIntensity} trackColor={colors.primary} thumbColor={colors.primary} />
        </>
      )}

      <View style={[styles.effectRow, { marginTop: 12 }]}>
        <Text style={[styles.toolLabel, { color: colors.textSecondary, flex: 1, marginBottom: 0 }]}>Noise/Grain</Text>
        <Pressable
          onPress={() => { setNoiseEnabled(!noiseEnabled); }}
          style={[styles.togglePill, { backgroundColor: noiseEnabled ? colors.primary : colors.inputBg }]}
        >
          <View style={[styles.toggleDot, { transform: [{ translateX: noiseEnabled ? 16 : 0 }], backgroundColor: '#fff' }]} />
        </Pressable>
      </View>
      {noiseEnabled && (
        <>
          <Text style={[styles.subLabel, { color: colors.textTertiary }]}>{t('opacity')}: {(noiseOpacity * 100).toFixed(0)}%</Text>
          <CustomSlider value={noiseOpacity} min={0.05} max={0.5} step={0.05} onValueChange={setNoiseOpacity} trackColor={colors.primary} thumbColor={colors.primary} />
        </>
      )}

      <Text style={[styles.toolLabel, { color: colors.textSecondary, marginTop: 16 }]}>{t('tint')}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bgRow}>
        {OVERLAY_COLORS.map((c, i) => (
          <Pressable
            key={i}
            onPress={() => { setOverlayColor(c); setOverlayOpacity(c === 'transparent' ? 0 : 0.3); }}
            style={[styles.bgItem, { width: 36, height: 36, borderRadius: 18 }, overlayColor === c && styles.bgItemSelected]}
          >
            <View style={[styles.bgPreview, { backgroundColor: c === 'transparent' ? '#888' : c, borderRadius: 16 }]}>
              {c === 'transparent' && <Ionicons name="close" size={16} color="#fff" style={{ alignSelf: 'center' }} />}
            </View>
          </Pressable>
        ))}
      </ScrollView>
      {overlayColor !== 'transparent' && (
        <>
          <Text style={[styles.subLabel, { color: colors.textTertiary, marginTop: 8 }]}>{t('tint')} {t('opacity')}</Text>
          <CustomSlider value={overlayOpacity} min={0} max={0.8} step={0.05} onValueChange={setOverlayOpacity} trackColor={colors.primary} thumbColor={colors.primary} />
        </>
      )}
      <View style={{ height: 20 }} />
    </ScrollView>
  );

  const renderLayersTab = () => (
    <ScrollView showsVerticalScrollIndicator={false} style={styles.toolContent}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <Text style={[styles.toolLabel, { color: colors.textSecondary, marginBottom: 0 }]}>{t('layers')} ({textLayers.length})</Text>
        <Pressable onPress={addTextLayer} style={[styles.smallBtn, { backgroundColor: colors.primary }]}>
          <Ionicons name="add" size={16} color="#fff" />
        </Pressable>
      </View>

      {textLayers.map((layer, idx) => (
        <Pressable
          key={layer.id}
          onPress={() => setSelectedLayerId(layer.id)}
          style={[styles.layerRow, {
            backgroundColor: selectedLayerId === layer.id ? colors.primaryLight : colors.inputBg,
            borderColor: selectedLayerId === layer.id ? colors.primary : colors.border,
          }]}
        >
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={{ fontSize: 13, fontFamily: 'Inter_600SemiBold', color: colors.text }} numberOfLines={1}>
              {layer.text || `Layer ${idx + 1}`}
            </Text>
            <Text style={{ fontSize: 10, fontFamily: 'Inter_400Regular', color: colors.textTertiary }}>
              {layer.font.name} - {layer.fontSize}px
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <Pressable onPress={() => {
              setTextLayers(prev => prev.map(l => l.id === layer.id ? { ...l, visible: !l.visible } : l));
            }}>
              <Ionicons name={layer.visible ? 'eye' : 'eye-off'} size={18} color={colors.textSecondary} />
            </Pressable>
            <Pressable onPress={() => {
              setTextLayers(prev => prev.map(l => l.id === layer.id ? { ...l, locked: !l.locked } : l));
            }}>
              <Ionicons name={layer.locked ? 'lock-closed' : 'lock-open'} size={16} color={colors.textSecondary} />
            </Pressable>
          </View>
        </Pressable>
      ))}

      {selectedLayerId && (
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          <Pressable onPress={moveLayerUp} style={[styles.smallBtn, { backgroundColor: colors.inputBg, flex: 1, height: 36, borderRadius: 8, flexDirection: 'row', gap: 4 }]}>
            <Ionicons name="arrow-up" size={16} color={colors.text} />
          </Pressable>
          <Pressable onPress={moveLayerDown} style={[styles.smallBtn, { backgroundColor: colors.inputBg, flex: 1, height: 36, borderRadius: 8, flexDirection: 'row', gap: 4 }]}>
            <Ionicons name="arrow-down" size={16} color={colors.text} />
          </Pressable>
          <Pressable onPress={duplicateLayer} style={[styles.smallBtn, { backgroundColor: '#8B5CF6', flex: 1, height: 36, borderRadius: 8, flexDirection: 'row', gap: 4 }]}>
            <Ionicons name="copy-outline" size={16} color="#fff" />
          </Pressable>
          <Pressable onPress={deleteSelectedLayer} style={[styles.smallBtn, { backgroundColor: colors.error, flex: 1, height: 36, borderRadius: 8, flexDirection: 'row', gap: 4 }]}>
            <Ionicons name="trash" size={16} color="#fff" />
          </Pressable>
        </View>
      )}
      <View style={{ height: 20 }} />
    </ScrollView>
  );

  const renderTemplatesTab = () => {
    const filtered = magicTemplates.filter(t => t.style === selectedTemplateStyle);
    return (
      <ScrollView showsVerticalScrollIndicator={false} style={styles.toolContent}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginBottom: 12 }}>
          {templateStyles.map(style => (
            <Pressable
              key={style}
              onPress={() => setSelectedTemplateStyle(style)}
              style={[styles.layerChip, {
                backgroundColor: selectedTemplateStyle === style ? colors.primaryLight : colors.inputBg,
                borderColor: selectedTemplateStyle === style ? colors.primary : colors.border,
              }]}
            >
              <Text style={{ fontSize: 12, fontFamily: 'Inter_600SemiBold', color: selectedTemplateStyle === style ? colors.primary : colors.text }}>
                {style}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
        <View style={styles.templateGrid}>
          {filtered.map(tmpl => {
            const grad = gradientBackgrounds.find(g => g.id === tmpl.gradientId) || gradientBackgrounds[0];
            return (
              <Pressable
                key={tmpl.id}
                onPress={() => {
                  if (tmpl.premium && !isPremium) {
                    setShowAdModal(true);
                    return;
                  }
                  applyTemplate(tmpl);
                }}
                style={styles.templateItem}
              >
                <LinearGradient
                  colors={grad.colors as [string, string, ...string[]]}
                  style={styles.templatePreview}
                >
                  <Text style={{
                    color: tmpl.textColor,
                    fontSize: 9,
                    fontFamily: 'Inter_600SemiBold',
                    textAlign: 'center',
                  }}>
                    Aa
                  </Text>
                  {tmpl.premium && (
                    <View style={styles.templateLock}>
                      <Ionicons name="lock-closed" size={8} color="#F59E0B" />
                    </View>
                  )}
                </LinearGradient>
                <Text style={{ fontSize: 10, fontFamily: 'Inter_400Regular', color: colors.textSecondary, textAlign: 'center', marginTop: 3 }} numberOfLines={1}>
                  {tmpl.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View style={{ height: 20 }} />
      </ScrollView>
    );
  };

  const renderToolContent = () => {
    switch (activeTab) {
      case 'background': return renderBackgroundTab();
      case 'text': return renderTextTab();
      case 'effects': return renderEffectsTab();
      case 'font': return renderFontTab();
      case 'color': return renderColorTab();
      case 'size': return renderSizeTab();
      case 'stickers': return renderStickersTab();
      case 'shapes': return renderShapesTab();
      case 'canvas': return renderCanvasTab();
      case 'layers': return renderLayersTab();
      case 'templates': return renderTemplatesTab();
    }
  };

  type BottomTool = 'bg' | 'text' | 'shapes' | 'layers' | 'fx';
  const [activeBottomTool, setActiveBottomTool] = useState<BottomTool>('bg');
  const [activeSubTool, setActiveSubTool] = useState<string | null>(null);

  type SubToolDef = { id: string; label: string; icon: string; action?: () => void };

  const subToolsMap: Record<BottomTool, SubToolDef[]> = {
    bg: [
      { id: 'solid_color', label: t('color'), icon: 'color-fill' },
      { id: 'gradient', label: t('gradients'), icon: 'color-palette' },
      { id: 'bg_image', label: t('gallery'), icon: 'image', action: () => handlePickImage() },
      { id: 'canvas', label: 'Canvas', icon: 'resize' },
      { id: 'brightness', label: t('brightness'), icon: 'sunny' },
      { id: 'contrast', label: 'Contrast', icon: 'contrast' },
      { id: 'vignette', label: 'Vignette', icon: 'aperture' },
      { id: 'noise', label: 'Noise', icon: 'grid' },
      { id: 'tint', label: t('tint'), icon: 'color-filter' },
      { id: 'filters', label: 'Filters', icon: 'options' },
      { id: 'frames', label: 'Frames', icon: 'albums' },
    ],
    text: [
      { id: 'edit', label: t('text'), icon: 'create' },
      { id: 'font', label: t('font'), icon: 'text' },
      { id: 'size', label: t('size'), icon: 'resize' },
      { id: 'text_color', label: t('color'), icon: 'color-palette' },
      { id: 'align', label: t('alignment'), icon: 'reorder-three' },
      { id: 'spacing', label: t('letterSpacing'), icon: 'swap-horizontal' },
      { id: 'line_height', label: t('lineHeight'), icon: 'menu' },
      { id: 'shadow', label: t('textShadow'), icon: 'partly-sunny' },
      { id: 'outline', label: t('outline'), icon: 'ellipse' },
      { id: 'glow', label: t('glow'), icon: 'flash' },
      { id: 'opacity', label: t('opacity'), icon: 'eye' },
      { id: 'rotation', label: 'Rotate', icon: 'refresh' },
      { id: 'curved', label: 'Curve', icon: 'git-compare' },
      { id: 'gradient_text', label: 'Gradient', icon: 'color-wand' },
      { id: 'flip_text', label: 'Flip', icon: 'swap-vertical' },
    ],
    shapes: [
      { id: 'stickers', label: t('stickers'), icon: 'happy' },
      { id: 'import_image', label: 'Import', icon: 'image', action: () => addImageLayer() },
      { id: 'add_rectangle', label: t('rectangle'), icon: 'square-outline', action: () => addShape('rectangle') },
      { id: 'add_circle', label: t('circle'), icon: 'ellipse-outline', action: () => addShape('circle') },
      { id: 'add_line', label: t('line'), icon: 'remove-outline', action: () => addShape('line') },
      { id: 'add_arrow', label: 'Arrow', icon: 'arrow-forward', action: () => addShape('arrow') },
      { id: 'add_triangle', label: 'Triangle', icon: 'triangle-outline', action: () => addShape('triangle') },
      { id: 'add_diamond', label: 'Diamond', icon: 'diamond-outline', action: () => addShape('diamond') },
    ],
    layers: [
      { id: 'add_layer', label: t('layers'), icon: 'add', action: () => addTextLayer() },
      { id: 'layer_list', label: 'List', icon: 'list' },
    ],
    fx: [
      { id: 'templates', label: t('templates'), icon: 'grid' },
    ],
  };

  const currentSubTools = subToolsMap[activeBottomTool];

  const handleSubToolPress = (tool: SubToolDef) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (tool.action) {
      tool.action();
      return;
    }
    setActiveSubTool(prev => prev === tool.id ? null : tool.id);
  };

  const handleBottomToolPress = (tool: BottomTool) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (activeBottomTool === tool) {
      setActiveSubTool(null);
    } else {
      setActiveBottomTool(tool);
      setActiveSubTool(null);
    }
  };

  const renderCompactContent = () => {
    switch (activeSubTool) {
      case 'gradient':
        return (
          <ScrollView showsVerticalScrollIndicator={false} style={{ paddingHorizontal: 12, paddingTop: 8 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bgRow}>
              {gradientBackgrounds.map(bg => (
                <Pressable
                  key={bg.id}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSelectedGradient(bg); setBgType('gradient'); saveToHistory();
                  }}
                  style={[styles.bgItem, selectedGradient.id === bg.id && bgType === 'gradient' && styles.bgItemSelected]}
                >
                  <LinearGradient colors={bg.colors as [string, string, ...string[]]} style={styles.bgPreview} />
                </Pressable>
              ))}
            </ScrollView>
          </ScrollView>
        );
      case 'solid_color':
        return (
          <ScrollView showsVerticalScrollIndicator={false} style={{ paddingHorizontal: 12, paddingTop: 8 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bgRow}>
              {solidBackgrounds.map(bg => (
                <Pressable
                  key={bg.id}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSolidColor(bg.color); setBgType('solid'); saveToHistory();
                  }}
                  style={[styles.bgItem, solidColor === bg.color && bgType === 'solid' && styles.bgItemSelected]}
                >
                  <View style={[styles.bgPreview, { backgroundColor: bg.color }]} />
                </Pressable>
              ))}
            </ScrollView>
          </ScrollView>
        );
      case 'canvas':
        return (
          <ScrollView showsVerticalScrollIndicator={false} style={{ paddingHorizontal: 12, paddingTop: 8 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {CANVAS_SIZES.map((size, i) => (
                <Pressable
                  key={i}
                  onPress={() => { setCanvasSize(size); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); saveToHistory(); }}
                  style={[styles.canvasSizeBtn, {
                    backgroundColor: canvasSize.label === size.label ? colors.primaryLight : colors.inputBg,
                    borderColor: canvasSize.label === size.label ? colors.primary : colors.border,
                  }]}
                >
                  <Text style={{ fontSize: 10, fontFamily: 'Inter_600SemiBold', color: canvasSize.label === size.label ? colors.primary : colors.text }}>{size.label}</Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        );
      case 'brightness':
        return (
          <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
            <Text style={[styles.toolLabel, { color: colors.textSecondary }]}>{t('brightness')}: {(brightnessOverlay * 100).toFixed(0)}%</Text>
            <CustomSlider value={brightnessOverlay} min={-0.5} max={0.5} step={0.05} onValueChange={v => setBrightnessOverlay(v)} trackColor={colors.primary} thumbColor={colors.primary} />
          </View>
        );
      case 'contrast':
        return (
          <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
            <Text style={[styles.toolLabel, { color: colors.textSecondary }]}>Contrast: {(contrastOverlay * 100).toFixed(0)}%</Text>
            <CustomSlider value={contrastOverlay} min={-0.5} max={0.5} step={0.05} onValueChange={v => setContrastOverlay(v)} trackColor={colors.primary} thumbColor={colors.primary} />
          </View>
        );
      case 'vignette':
        return (
          <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
            <View style={styles.effectRow}>
              <Text style={[styles.toolLabel, { color: colors.textSecondary, flex: 1, marginBottom: 0 }]}>Vignette</Text>
              <Pressable
                onPress={() => setVignetteEnabled(!vignetteEnabled)}
                style={[styles.togglePill, { backgroundColor: vignetteEnabled ? colors.primary : colors.inputBg }]}
              >
                <View style={[styles.toggleDot, { transform: [{ translateX: vignetteEnabled ? 16 : 0 }], backgroundColor: '#fff' }]} />
              </Pressable>
            </View>
            {vignetteEnabled && (
              <>
                <Text style={[styles.subLabel, { color: colors.textTertiary }]}>Intensity: {(vignetteIntensity * 100).toFixed(0)}%</Text>
                <CustomSlider value={vignetteIntensity} min={0.1} max={1} step={0.05} onValueChange={setVignetteIntensity} trackColor={colors.primary} thumbColor={colors.primary} />
              </>
            )}
          </View>
        );
      case 'noise':
        return (
          <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
            <View style={styles.effectRow}>
              <Text style={[styles.toolLabel, { color: colors.textSecondary, flex: 1, marginBottom: 0 }]}>Noise/Grain</Text>
              <Pressable
                onPress={() => setNoiseEnabled(!noiseEnabled)}
                style={[styles.togglePill, { backgroundColor: noiseEnabled ? colors.primary : colors.inputBg }]}
              >
                <View style={[styles.toggleDot, { transform: [{ translateX: noiseEnabled ? 16 : 0 }], backgroundColor: '#fff' }]} />
              </Pressable>
            </View>
            {noiseEnabled && (
              <>
                <Text style={[styles.subLabel, { color: colors.textTertiary }]}>{t('opacity')}: {(noiseOpacity * 100).toFixed(0)}%</Text>
                <CustomSlider value={noiseOpacity} min={0.05} max={0.5} step={0.05} onValueChange={setNoiseOpacity} trackColor={colors.primary} thumbColor={colors.primary} />
              </>
            )}
          </View>
        );
      case 'tint':
        return (
          <ScrollView showsVerticalScrollIndicator={false} style={{ paddingHorizontal: 12, paddingTop: 8 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bgRow}>
              {OVERLAY_COLORS.map((c, i) => (
                <Pressable
                  key={i}
                  onPress={() => { setOverlayColor(c); setOverlayOpacity(c === 'transparent' ? 0 : 0.3); }}
                  style={[styles.bgItem, { width: 36, height: 36, borderRadius: 18 }, overlayColor === c && styles.bgItemSelected]}
                >
                  <View style={[styles.bgPreview, { backgroundColor: c === 'transparent' ? '#888' : c, borderRadius: 16 }]}>
                    {c === 'transparent' && <Ionicons name="close" size={16} color="#fff" style={{ alignSelf: 'center' }} />}
                  </View>
                </Pressable>
              ))}
            </ScrollView>
            {overlayColor !== 'transparent' && (
              <>
                <Text style={[styles.subLabel, { color: colors.textTertiary, marginTop: 8 }]}>{t('tint')} {t('opacity')}</Text>
                <CustomSlider value={overlayOpacity} min={0} max={0.8} step={0.05} onValueChange={setOverlayOpacity} trackColor={colors.primary} thumbColor={colors.primary} />
              </>
            )}
          </ScrollView>
        );
      case 'filters':
        return (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 8, gap: 8 }}>
            {FILTER_PRESETS.map(f => (
              <Pressable
                key={f.id}
                onPress={() => { setActiveFilter(f); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); saveToHistory(); }}
                style={[{
                  width: 64, height: 64, borderRadius: 12, overflow: 'hidden',
                  borderWidth: activeFilter.id === f.id ? 2 : 1,
                  borderColor: activeFilter.id === f.id ? colors.primary : colors.border,
                }]}
              >
                <View style={{ flex: 1, backgroundColor: f.overlay === 'transparent' ? colors.inputBg : f.overlay }} />
                <Text style={{ position: 'absolute', bottom: 2, left: 0, right: 0, textAlign: 'center', fontSize: 9, fontFamily: 'Inter_600SemiBold', color: f.id === 'noir' ? '#fff' : colors.text }}>{f.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
        );
      case 'frames':
        return (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 8, gap: 8 }}>
            {FRAME_PRESETS.map(f => (
              <Pressable
                key={f.id}
                onPress={() => { setActiveFrame(f); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); saveToHistory(); }}
                style={[{
                  width: 64, height: 64, borderRadius: 8,
                  borderWidth: activeFrame.id === f.id ? 2 : 1,
                  borderColor: activeFrame.id === f.id ? colors.primary : colors.border,
                  alignItems: 'center', justifyContent: 'center',
                  backgroundColor: colors.inputBg,
                }]}
              >
                <View style={{
                  width: 40, height: 40,
                  borderWidth: f.borderWidth || 1,
                  borderColor: f.borderColor === 'transparent' ? colors.border : f.borderColor,
                  borderRadius: f.borderRadius,
                  backgroundColor: f.id === 'none' ? 'transparent' : colors.card,
                }} />
                <Text style={{ position: 'absolute', bottom: 2, fontSize: 8, fontFamily: 'Inter_400Regular', color: colors.textSecondary }}>{f.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
        );
      case 'curved':
        return (
          <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
            {selectedLayer ? (
              <>
                <View style={styles.effectRow}>
                  <Text style={[styles.toolLabel, { color: colors.textSecondary, flex: 1, marginBottom: 0 }]}>Curved Text</Text>
                  <Pressable
                    onPress={() => { updateSelectedLayer({ curvedText: !selectedLayer.curvedText }); saveToHistory(); }}
                    style={[styles.togglePill, { backgroundColor: selectedLayer.curvedText ? colors.primary : colors.inputBg }]}
                  >
                    <View style={[styles.toggleDot, { transform: [{ translateX: selectedLayer.curvedText ? 16 : 0 }], backgroundColor: '#fff' }]} />
                  </Pressable>
                </View>
                {selectedLayer.curvedText && (
                  <>
                    <Text style={[styles.subLabel, { color: colors.textTertiary, marginTop: 8 }]}>Curve Radius: {selectedLayer.curveRadius}</Text>
                    <CustomSlider value={selectedLayer.curveRadius} min={50} max={400} step={10} onValueChange={v => updateSelectedLayer({ curveRadius: v })} trackColor={colors.primary} thumbColor={colors.primary} />
                  </>
                )}
              </>
            ) : (
              <Text style={{ color: colors.textTertiary, fontFamily: 'Inter_400Regular', fontSize: 13, textAlign: 'center', paddingTop: 20 }}>Select a text layer first</Text>
            )}
          </View>
        );
      case 'gradient_text':
        return (
          <View style={{ paddingHorizontal: 12, paddingTop: 8 }}>
            {selectedLayer ? (
              <>
                <View style={[styles.effectRow, { marginBottom: 10 }]}>
                  <Text style={[styles.toolLabel, { color: colors.textSecondary, flex: 1, marginBottom: 0 }]}>Gradient Text</Text>
                  <Pressable
                    onPress={() => { updateSelectedLayer({ gradientText: !selectedLayer.gradientText }); saveToHistory(); }}
                    style={[styles.togglePill, { backgroundColor: selectedLayer.gradientText ? colors.primary : colors.inputBg }]}
                  >
                    <View style={[styles.toggleDot, { transform: [{ translateX: selectedLayer.gradientText ? 16 : 0 }], backgroundColor: '#fff' }]} />
                  </Pressable>
                </View>
                {selectedLayer.gradientText && (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                    {GRADIENT_TEXT_PRESETS.map(g => (
                      <Pressable
                        key={g.id}
                        onPress={() => { updateSelectedLayer({ gradientColors: g.colors }); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); saveToHistory(); }}
                        style={{ width: 48, height: 48, borderRadius: 12, overflow: 'hidden', borderWidth: 2, borderColor: selectedLayer.gradientColors[0] === g.colors[0] ? colors.primary : 'transparent' }}
                      >
                        <LinearGradient colors={g.colors as [string, string, ...string[]]} style={{ flex: 1 }} />
                        <Text style={{ position: 'absolute', bottom: 1, left: 0, right: 0, textAlign: 'center', fontSize: 8, color: '#fff', fontFamily: 'Inter_400Regular' }}>{g.name}</Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                )}
              </>
            ) : (
              <Text style={{ color: colors.textTertiary, fontFamily: 'Inter_400Regular', fontSize: 13, textAlign: 'center', paddingTop: 20 }}>Select a text layer first</Text>
            )}
          </View>
        );
      case 'flip_text':
        return (
          <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
            {selectedLayer ? (
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <Pressable
                  onPress={() => { updateSelectedLayer({ flipH: !selectedLayer.flipH }); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); saveToHistory(); }}
                  style={[styles.canvasSizeBtn, { flex: 1, backgroundColor: selectedLayer.flipH ? colors.primaryLight : colors.inputBg, borderColor: selectedLayer.flipH ? colors.primary : colors.border }]}
                >
                  <Ionicons name="swap-horizontal" size={18} color={selectedLayer.flipH ? colors.primary : colors.text} />
                  <Text style={{ fontSize: 12, fontFamily: 'Inter_600SemiBold', color: selectedLayer.flipH ? colors.primary : colors.text, marginTop: 4 }}>Flip H</Text>
                </Pressable>
                <Pressable
                  onPress={() => { updateSelectedLayer({ flipV: !selectedLayer.flipV }); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); saveToHistory(); }}
                  style={[styles.canvasSizeBtn, { flex: 1, backgroundColor: selectedLayer.flipV ? colors.primaryLight : colors.inputBg, borderColor: selectedLayer.flipV ? colors.primary : colors.border }]}
                >
                  <Ionicons name="swap-vertical" size={18} color={selectedLayer.flipV ? colors.primary : colors.text} />
                  <Text style={{ fontSize: 12, fontFamily: 'Inter_600SemiBold', color: selectedLayer.flipV ? colors.primary : colors.text, marginTop: 4 }}>Flip V</Text>
                </Pressable>
              </View>
            ) : (
              <Text style={{ color: colors.textTertiary, fontFamily: 'Inter_400Regular', fontSize: 13, textAlign: 'center', paddingTop: 20 }}>Select a text layer first</Text>
            )}
          </View>
        );
      case 'edit':
        return (
          <View style={{ paddingHorizontal: 12, paddingTop: 8 }}>
            {selectedLayer && (
              <TextInput
                style={[styles.textEditor, { color: colors.text, backgroundColor: colors.inputBg, borderColor: colors.border, fontFamily: 'Inter_400Regular', height: 70 }]}
                multiline
                value={selectedLayer.text}
                onChangeText={text => updateSelectedLayer({ text })}
                onEndEditing={saveToHistory}
                placeholder={t('enterText')}
                placeholderTextColor={colors.textTertiary}
              />
            )}
          </View>
        );
      case 'font':
        return (
          <FlatList
            data={editorFonts.filter(f => f.language === 'all' || f.language === language)}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => handleFontSelect(item)}
                style={[styles.fontItem, { borderBottomColor: colors.border }, selectedLayer?.font.id === item.id && { backgroundColor: colors.primaryLight }]}
              >
                <Text style={[styles.fontPreview, { color: colors.text, fontFamily: item.family }]} numberOfLines={1}>{item.name}</Text>
                {selectedLayer?.font.id === item.id && <Ionicons name="checkmark-circle" size={18} color={colors.primary} />}
              </Pressable>
            )}
            style={{ paddingHorizontal: 12 }}
            showsVerticalScrollIndicator={false}
          />
        );
      case 'size':
        return (
          <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
            <Text style={[styles.sizeLabel, { color: colors.text, fontSize: 20 }]}>{selectedLayer?.fontSize || 24}px</Text>
            <CustomSlider value={selectedLayer?.fontSize || 24} min={8} max={120} step={1} onValueChange={v => updateSelectedLayer({ fontSize: v })} trackColor={colors.primary} thumbColor={colors.primary} />
          </View>
        );
      case 'text_color':
        return (
          <ScrollView showsVerticalScrollIndicator={false} style={{ paddingHorizontal: 12, paddingTop: 8 }}>
            <View style={styles.colorGrid}>
              {textColors.map(color => (
                <Pressable
                  key={color}
                  onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); updateSelectedLayer({ color }); saveToHistory(); }}
                  style={[styles.colorItem, { backgroundColor: color, borderColor: color === '#FFFFFF' ? '#ddd' : color }, selectedLayer?.color === color && styles.colorItemSelected]}
                >
                  {selectedLayer?.color === color && (
                    <Ionicons name="checkmark" size={14} color={color === '#FFFFFF' || color === '#FFEB3B' || color === '#CDDC39' || color === '#FFD700' || color === '#F0E68C' ? '#000' : '#fff'} />
                  )}
                </Pressable>
              ))}
            </View>
          </ScrollView>
        );
      case 'align':
        return (
          <View style={{ paddingHorizontal: 16, paddingTop: 16, flexDirection: 'row', gap: 8, justifyContent: 'center' }}>
            {(['left', 'center', 'right'] as const).map(align => (
              <Pressable
                key={align}
                onPress={() => { updateSelectedLayer({ textAlign: align }); saveToHistory(); }}
                style={[styles.alignBtn, { backgroundColor: selectedLayer?.textAlign === align ? colors.primaryLight : colors.inputBg }]}
              >
                <Ionicons
                  name={align === 'left' ? 'reorder-three' : align === 'center' ? 'menu' : 'reorder-four'}
                  size={20}
                  color={selectedLayer?.textAlign === align ? colors.primary : colors.textSecondary}
                />
              </Pressable>
            ))}
          </View>
        );
      case 'spacing':
        return (
          <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
            <Text style={[styles.toolLabel, { color: colors.textSecondary }]}>{t('letterSpacing')}: {selectedLayer?.letterSpacing.toFixed(1)}</Text>
            <CustomSlider value={selectedLayer?.letterSpacing || 0} min={0} max={10} step={0.5} onValueChange={v => updateSelectedLayer({ letterSpacing: v })} trackColor={colors.primary} thumbColor={colors.primary} />
          </View>
        );
      case 'line_height':
        return (
          <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
            <Text style={[styles.toolLabel, { color: colors.textSecondary }]}>{t('lineHeight')}: {selectedLayer?.lineHeight.toFixed(1)}</Text>
            <CustomSlider value={selectedLayer?.lineHeight || 1.5} min={1} max={3} step={0.1} onValueChange={v => updateSelectedLayer({ lineHeight: v })} trackColor={colors.primary} thumbColor={colors.primary} />
          </View>
        );
      case 'shadow':
        return (
          <ScrollView showsVerticalScrollIndicator={false} style={{ paddingHorizontal: 12, paddingTop: 8 }}>
            <View style={styles.effectRow}>
              <Text style={[styles.toolLabel, { color: colors.textSecondary, flex: 1, marginBottom: 0 }]}>{t('textShadow')}</Text>
              <Pressable
                onPress={() => { updateSelectedLayer({ textShadow: !selectedLayer?.textShadow }); saveToHistory(); }}
                style={[styles.togglePill, { backgroundColor: selectedLayer?.textShadow ? colors.primary : colors.inputBg }]}
              >
                <View style={[styles.toggleDot, { transform: [{ translateX: selectedLayer?.textShadow ? 16 : 0 }], backgroundColor: '#fff' }]} />
              </Pressable>
            </View>
            {selectedLayer?.textShadow && (
              <>
                <Text style={[styles.subLabel, { color: colors.textTertiary }]}>Radius: {selectedLayer.shadowRadius}</Text>
                <CustomSlider value={selectedLayer.shadowRadius} min={0} max={20} step={1} onValueChange={v => updateSelectedLayer({ shadowRadius: v })} trackColor={colors.primary} thumbColor={colors.primary} />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bgRow}>
                  {['rgba(0,0,0,0.6)', '#000000', '#FF0000', '#00FF00', '#0000FF', '#FFD700', '#FF00FF', '#00FFFF'].map(c => (
                    <Pressable key={c} onPress={() => { updateSelectedLayer({ shadowColor: c }); saveToHistory(); }}
                      style={[styles.miniColor, { backgroundColor: c }, selectedLayer.shadowColor === c && styles.miniColorSelected]}
                    />
                  ))}
                </ScrollView>
              </>
            )}
          </ScrollView>
        );
      case 'outline':
        return (
          <ScrollView showsVerticalScrollIndicator={false} style={{ paddingHorizontal: 12, paddingTop: 8 }}>
            <View style={styles.effectRow}>
              <Text style={[styles.toolLabel, { color: colors.textSecondary, flex: 1, marginBottom: 0 }]}>{t('outline')}</Text>
              <Pressable
                onPress={() => { updateSelectedLayer({ outline: !selectedLayer?.outline }); saveToHistory(); }}
                style={[styles.togglePill, { backgroundColor: selectedLayer?.outline ? colors.primary : colors.inputBg }]}
              >
                <View style={[styles.toggleDot, { transform: [{ translateX: selectedLayer?.outline ? 16 : 0 }], backgroundColor: '#fff' }]} />
              </Pressable>
            </View>
            {selectedLayer?.outline && (
              <>
                <Text style={[styles.subLabel, { color: colors.textTertiary }]}>Width: {selectedLayer.outlineWidth}</Text>
                <CustomSlider value={selectedLayer.outlineWidth} min={1} max={5} step={0.5} onValueChange={v => updateSelectedLayer({ outlineWidth: v })} trackColor={colors.primary} thumbColor={colors.primary} />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bgRow}>
                  {['#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF', '#FFD700', '#FF00FF', '#00FFFF', '#B8860B'].map(c => (
                    <Pressable key={c} onPress={() => { updateSelectedLayer({ outlineColor: c }); saveToHistory(); }}
                      style={[styles.miniColor, { backgroundColor: c }, selectedLayer.outlineColor === c && styles.miniColorSelected]}
                    />
                  ))}
                </ScrollView>
              </>
            )}
          </ScrollView>
        );
      case 'glow':
        return (
          <ScrollView showsVerticalScrollIndicator={false} style={{ paddingHorizontal: 12, paddingTop: 8 }}>
            <View style={styles.effectRow}>
              <Text style={[styles.toolLabel, { color: colors.textSecondary, flex: 1, marginBottom: 0 }]}>{t('glow')}</Text>
              <Pressable
                onPress={() => { updateSelectedLayer({ glow: !selectedLayer?.glow }); saveToHistory(); }}
                style={[styles.togglePill, { backgroundColor: selectedLayer?.glow ? colors.primary : colors.inputBg }]}
              >
                <View style={[styles.toggleDot, { transform: [{ translateX: selectedLayer?.glow ? 16 : 0 }], backgroundColor: '#fff' }]} />
              </Pressable>
            </View>
            {selectedLayer?.glow && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.bgRow, { marginTop: 8 }]}>
                {['#FFFFFF', '#00FF41', '#FF00FF', '#00BFFF', '#FFD700', '#FF69B4', '#00FFFF', '#FF4500', '#39FF14'].map(c => (
                  <Pressable key={c} onPress={() => { updateSelectedLayer({ glowColor: c }); saveToHistory(); }}
                    style={[styles.miniColor, { backgroundColor: c }, selectedLayer.glowColor === c && styles.miniColorSelected]}
                  />
                ))}
              </ScrollView>
            )}
          </ScrollView>
        );
      case 'opacity':
        return (
          <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
            <Text style={[styles.toolLabel, { color: colors.textSecondary }]}>{t('opacity')}: {selectedLayer?.opacity.toFixed(1)}</Text>
            <CustomSlider value={selectedLayer?.opacity || 1} min={0.1} max={1} step={0.05} onValueChange={v => updateSelectedLayer({ opacity: v })} trackColor={colors.primary} thumbColor={colors.primary} />
          </View>
        );
      case 'rotation':
        return (
          <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
            <Text style={[styles.toolLabel, { color: colors.textSecondary }]}>Rotation: {selectedLayer?.rotation}°</Text>
            <CustomSlider value={selectedLayer?.rotation || 0} min={-180} max={180} step={1} onValueChange={v => updateSelectedLayer({ rotation: v })} trackColor={colors.primary} thumbColor={colors.primary} />
          </View>
        );
      case 'stickers':
        return (
          <ScrollView showsVerticalScrollIndicator={false} style={{ paddingHorizontal: 12, paddingTop: 4 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.bgRow, { marginBottom: 6 }]}>
              {['#FFFFFF', '#000000', '#FF0000', '#00FF00', '#0000FF', '#FFD700', '#FF69B4', '#00FFFF', '#FF4500', '#9C27B0'].map(c => (
                <Pressable key={c} onPress={() => setStickerColor(c)}
                  style={[styles.miniColor, { backgroundColor: c }, stickerColor === c && styles.miniColorSelected]}
                />
              ))}
            </ScrollView>
            <View style={styles.stickerGrid}>
              {STICKER_ICONS.map((s, i) => (
                <Pressable key={i} onPress={() => addSticker(s.icon, s.set)} style={[styles.stickerItem, { backgroundColor: colors.inputBg }]}>
                  {renderStickerIcon(s.icon, s.set, 22, colors.text)}
                </Pressable>
              ))}
            </View>
          </ScrollView>
        );
      case 'layer_list':
        return renderLayersTab();
      case 'templates':
        return renderTemplatesTab();
      default:
        return null;
    }
  };

  const bottomWebInset = Platform.OS === 'web' ? 34 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.topBar, { paddingTop: insets.top + webTopInset + 4 }]}>
        <Pressable onPress={() => {
          saveProject(getCurrentState());
          router.back();
        }} style={styles.topBtn}>
          <Ionicons name="close" size={24} color={colors.text} />
        </Pressable>
        <View style={styles.topActions}>
          <Pressable onPress={undo} style={[styles.topBtn, { opacity: historyIndex <= 0 ? 0.3 : 1 }]}>
            <Ionicons name="arrow-undo" size={20} color={colors.text} />
          </Pressable>
          <Pressable onPress={redo} style={[styles.topBtn, { opacity: historyIndex >= history.length - 1 ? 0.3 : 1 }]}>
            <Ionicons name="arrow-redo" size={20} color={colors.text} />
          </Pressable>
          <Pressable
            onPress={() => applyMagic()}
            style={[styles.magicBtn, { backgroundColor: '#8B5CF6' }]}
          >
            <MaterialCommunityIcons name="auto-fix" size={18} color="#fff" />
          </Pressable>
          <Pressable onPress={() => setShowShareModal(true)} style={styles.topBtn}>
            <Ionicons name="share-outline" size={22} color={colors.text} />
          </Pressable>
          <Pressable
            onPress={handleSave}
            disabled={isSaving}
            style={[styles.saveBtn, { backgroundColor: colors.primary, opacity: isSaving ? 0.6 : 1 }]}
          >
            {isSaving ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Ionicons name="download-outline" size={18} color="#fff" />
                <Text style={styles.saveBtnText}>{t('save')}</Text>
              </>
            )}
          </Pressable>
        </View>
      </View>

      <View style={styles.canvasContainer}>
        <ViewShot ref={viewShotRef} options={{ format: 'png', quality: 1.0, result: 'tmpfile' }}>
          {renderCanvas()}
        </ViewShot>
      </View>

      <View style={{ flex: 1 }} />

      {activeSubTool ? (
        <View style={[styles.compactPanel, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {renderCompactContent()}
        </View>
      ) : (
        <View style={[styles.templateStrip, { borderTopColor: colors.border }]}>
          <Pressable
            onPress={() => {
              getRecentProjects().then(p => {
                if (p.length > 0) {
                  setRecentProjects(p);
                  setShowRecoveryModal(true);
                }
              });
            }}
            style={[styles.projectsBtn, { backgroundColor: colors.inputBg }]}
          >
            <Ionicons name="folder-open" size={20} color={colors.textSecondary} />
            <Text style={[styles.projectsBtnText, { color: colors.textSecondary }]}>
              {language === 'bn' ? 'প্রজেক্ট' : language === 'hi' ? 'प्रोजेक्ट' : 'Projects'}
            </Text>
          </Pressable>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.templateStripRow}>
            {magicTemplates.filter(t => !t.premium).slice(0, 12).map(tmpl => {
              const grad = gradientBackgrounds.find(g => g.id === tmpl.gradientId) || gradientBackgrounds[0];
              return (
                <Pressable
                  key={tmpl.id}
                  onPress={() => applyTemplate(tmpl)}
                  style={styles.templateStripItem}
                >
                  <LinearGradient
                    colors={grad.colors as [string, string, ...string[]]}
                    style={styles.templateStripPreview}
                  >
                    <Text style={{ color: tmpl.textColor, fontSize: 11, fontFamily: 'Inter_600SemiBold' }}>
                      {tmpl.name.length > 7 ? tmpl.name.substring(0, 7) : tmpl.name}
                    </Text>
                  </LinearGradient>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      )}

      <View style={[styles.subToolStrip, { borderTopColor: colors.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.subToolRow}>
          {currentSubTools.map(tool => (
            <Pressable key={tool.id} onPress={() => handleSubToolPress(tool)} style={styles.subToolBtn}>
              <Ionicons name={tool.icon as any} size={22} color={activeSubTool === tool.id ? colors.primary : colors.textSecondary} />
              <Text style={[styles.subToolLabel, { color: activeSubTool === tool.id ? colors.primary : colors.textSecondary }]}>
                {tool.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + bottomWebInset, backgroundColor: colors.card, borderTopColor: colors.border }]}>
        {([
          { id: 'bg' as BottomTool, icon: 'settings-outline', iconSet: 'Ionicons' },
          { id: 'text' as BottomTool, icon: 'format-text', iconSet: 'MaterialCommunityIcons' },
          { id: 'shapes' as BottomTool, icon: 'shapes-outline', iconSet: 'Ionicons' },
          { id: 'layers' as BottomTool, icon: 'layers-outline', iconSet: 'Ionicons' },
          { id: 'fx' as BottomTool, icon: 'auto-fix', iconSet: 'MaterialCommunityIcons' },
        ]).map(item => (
          <Pressable
            key={item.id}
            onPress={() => handleBottomToolPress(item.id)}
            style={styles.bottomBarBtn}
          >
            {item.iconSet === 'MaterialCommunityIcons' ? (
              <MaterialCommunityIcons
                name={item.icon as any}
                size={24}
                color={activeBottomTool === item.id ? colors.primary : colors.textSecondary}
              />
            ) : (
              <Ionicons
                name={item.icon as any}
                size={24}
                color={activeBottomTool === item.id ? colors.primary : colors.textSecondary}
              />
            )}
          </Pressable>
        ))}
      </View>

      <Modal visible={showShareModal} transparent animationType="slide" onRequestClose={() => setShowShareModal(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowShareModal(false)}>
          <Pressable style={[styles.shareModal, { backgroundColor: colors.card }]} onPress={e => e.stopPropagation()}>
            <View style={styles.shareHandle} />
            <Text style={[styles.shareTitle, { color: colors.text }]}>{t('share')}</Text>
            <View style={styles.shareGrid}>
              {SHARE_TARGETS.map(target => (
                <Pressable
                  key={target.id}
                  onPress={() => handleShareAction(target.id)}
                  style={styles.shareItem}
                >
                  <View style={[styles.shareIcon, { backgroundColor: target.color + '20' }]}>
                    <Ionicons name={target.icon as any} size={24} color={target.color} />
                  </View>
                  <Text style={[styles.shareLabel, { color: colors.text }]} numberOfLines={2}>{target.label}</Text>
                </Pressable>
              ))}
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={showRecoveryModal} transparent animationType="fade" onRequestClose={() => setShowRecoveryModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.recoveryModal, { backgroundColor: colors.card }]}>
            <Text style={[styles.recoveryTitle, { color: colors.text }]}>
              {language === 'bn' ? 'আগের কাজ ফিরিয়ে আনুন' : language === 'hi' ? 'पिछला काम वापस लाएं' : 'Recover Previous Work'}
            </Text>
            <Text style={[styles.recoveryDesc, { color: colors.textSecondary }]}>
              {language === 'bn' ? 'আপনার শেষ ৩টি প্রজেক্ট পাওয়া গেছে' : language === 'hi' ? 'आपके अंतिम 3 प्रोजेक्ट मिले' : 'Found your last 3 projects'}
            </Text>
            {recentProjects.map((proj, idx) => (
              <Pressable
                key={proj.id}
                onPress={() => {
                  applySnapshot(proj.state);
                  if (proj.state.textLayers?.length > 0) {
                    setSelectedLayerId(proj.state.textLayers[0].id);
                  }
                  setShowRecoveryModal(false);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                }}
                style={[styles.recoveryItem, { backgroundColor: colors.inputBg, borderColor: colors.border }]}
              >
                <Ionicons name="document-outline" size={24} color={colors.primary} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={{ fontSize: 14, fontFamily: 'Inter_600SemiBold', color: colors.text }}>
                    {language === 'bn' ? `প্রজেক্ট ${idx + 1}` : language === 'hi' ? `प्रोजेक्ट ${idx + 1}` : `Project ${idx + 1}`}
                  </Text>
                  <Text style={{ fontSize: 11, fontFamily: 'Inter_400Regular', color: colors.textTertiary }}>
                    {new Date(proj.timestamp).toLocaleString()}
                  </Text>
                  <Text style={{ fontSize: 11, fontFamily: 'Inter_400Regular', color: colors.textSecondary }} numberOfLines={1}>
                    {proj.state.textLayers?.[0]?.text || 'Empty canvas'}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
              </Pressable>
            ))}
            <Pressable
              onPress={() => setShowRecoveryModal(false)}
              style={[styles.recoveryDismiss, { borderColor: colors.border }]}
            >
              <Text style={{ fontSize: 14, fontFamily: 'Inter_600SemiBold', color: colors.text }}>
                {language === 'bn' ? 'নতুন শুরু করুন' : language === 'hi' ? 'नया शुरू करें' : 'Start Fresh'}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal visible={showAdModal} transparent animationType="fade" onRequestClose={() => setShowAdModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.adModal, { backgroundColor: colors.card }]}>
            <View style={styles.adModalHeader}>
              <Ionicons name="lock-open" size={32} color="#F59E0B" />
              <Text style={[styles.adModalTitle, { color: colors.text }]}>{t('premiumFonts')}</Text>
              <Text style={[styles.adModalDesc, { color: colors.textSecondary }]}>{t('unlockPremium')}</Text>
            </View>
            <View style={[styles.adBox, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
              <Ionicons name="play-circle" size={40} color={colors.textTertiary} />
              <Text style={[styles.adBoxText, { color: colors.textTertiary }]}>{t('adPlaceholder')}</Text>
            </View>
            <View style={styles.adModalActions}>
              <Pressable
                onPress={() => setShowAdModal(false)}
                style={[styles.adCancelBtn, { borderColor: colors.border }]}
              >
                <Text style={[styles.adCancelText, { color: colors.text }]}>{t('cancel')}</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  const premiumFont = editorFonts.find(f => f.premium);
                  if (premiumFont) {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    updateSelectedLayer({ font: premiumFont });
                    setShowAdModal(false);
                  }
                }}
                style={[styles.adWatchBtn, { backgroundColor: '#F59E0B' }]}
              >
                <Ionicons name="play" size={16} color="#fff" />
                <Text style={styles.adWatchText}>{language === 'en' ? 'Watch & Unlock' : language === 'bn' ? 'দেখুন ও আনলক' : 'देखें और अनलॉक करें'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <InterstitialAdModal
        visible={saveInterstitial.showAd}
        onDismiss={saveInterstitial.dismissAd}
        placement="interstitial_save"
      />
      <InterstitialAdModal
        visible={shareInterstitial.showAd}
        onDismiss={shareInterstitial.dismissAd}
        placement="interstitial_share"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 12, paddingBottom: 6,
  },
  topBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  magicBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  saveBtn: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 12, gap: 5, minWidth: 80, justifyContent: 'center',
  },
  saveBtnText: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#fff' },
  canvasContainer: { alignItems: 'center', paddingHorizontal: CANVAS_PADDING },
  canvas: { borderRadius: 12, overflow: 'hidden' },
  templateStrip: { paddingVertical: 8, paddingLeft: 10, flexDirection: 'row', alignItems: 'center', borderTopWidth: 1 },
  projectsBtn: { alignItems: 'center', justifyContent: 'center', width: 56, height: 56, borderRadius: 10, marginRight: 8 },
  projectsBtnText: { fontSize: 8, fontFamily: 'Inter_600SemiBold', marginTop: 2 },
  templateStripRow: { gap: 6, paddingRight: 16 },
  templateStripItem: { width: 56, height: 56 },
  templateStripPreview: { width: 56, height: 56, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  bottomBar: {
    flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center',
    paddingTop: 10, borderTopWidth: 1,
  },
  bottomBarBtn: { alignItems: 'center', justifyContent: 'center', width: 48, height: 40 },
  subToolStrip: { borderTopWidth: 1, paddingVertical: 4 },
  subToolRow: { paddingHorizontal: 8, gap: 0 },
  subToolBtn: { width: 68, height: 52, alignItems: 'center', justifyContent: 'center' },
  subToolLabel: { fontSize: 9, fontFamily: 'Inter_400Regular', marginTop: 2 },
  compactPanel: { height: 140, borderTopWidth: 1, borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  toolPanel: {
    height: SCREEN_HEIGHT * 0.35, borderTopLeftRadius: 20, borderTopRightRadius: 20,
    borderWidth: 1, borderBottomWidth: 0,
  },
  subTabsRow: { paddingHorizontal: 12, paddingTop: 10, paddingBottom: 2, gap: 0, flexDirection: 'row' },
  subTabItem: { paddingHorizontal: 14, paddingVertical: 6, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  subTabText: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  toolContentWrapper: { flex: 1 },
  toolContent: { paddingHorizontal: 16, paddingTop: 4 },
  toolLabel: { fontSize: 12, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.5, marginBottom: 6 },
  subLabel: { fontSize: 11, fontFamily: 'Inter_400Regular', marginBottom: 4, marginTop: 6 },
  bgRow: { gap: 8, paddingBottom: 4 },
  bgItem: { width: 48, height: 48, borderRadius: 12, borderWidth: 2, borderColor: 'transparent', padding: 2 },
  bgItemSelected: { borderColor: '#0891B2' },
  bgPreview: { flex: 1, borderRadius: 10 },
  galleryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 10, borderRadius: 12, marginTop: 10, gap: 8,
  },
  galleryBtnText: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#fff' },
  textEditor: {
    height: 80, borderRadius: 12, borderWidth: 1, padding: 12,
    fontSize: 14, textAlignVertical: 'top',
  },
  fontItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 10, paddingHorizontal: 4, borderBottomWidth: 1,
  },
  fontPreview: { fontSize: 15, flex: 1 },
  fontMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  proBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, gap: 4 },
  proText: { fontSize: 10, fontFamily: 'Inter_600SemiBold', color: '#F59E0B' },
  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  colorItem: {
    width: 36, height: 36, borderRadius: 18, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
  },
  colorItemSelected: { borderWidth: 3, borderColor: '#0891B2' },
  sizeLabel: { fontSize: 28, fontFamily: 'Poppins_700Bold', textAlign: 'center', marginBottom: 8 },
  sizeControls: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sizeBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  sizeBar: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sizeDot: { width: 10, height: 10, borderRadius: 5 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  shareModal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 40 },
  shareHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#ccc', alignSelf: 'center', marginBottom: 16 },
  shareTitle: { fontSize: 18, fontFamily: 'Poppins_700Bold', marginBottom: 16 },
  shareGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  shareItem: { width: (SCREEN_WIDTH - 40 - 48) / 5, alignItems: 'center' },
  shareIcon: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  shareLabel: { fontSize: 10, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  recoveryModal: { width: '90%', borderRadius: 20, padding: 24, alignSelf: 'center', marginBottom: 'auto', marginTop: 'auto' },
  recoveryTitle: { fontSize: 20, fontFamily: 'Poppins_700Bold', marginBottom: 4, textAlign: 'center' },
  recoveryDesc: { fontSize: 13, fontFamily: 'Inter_400Regular', marginBottom: 16, textAlign: 'center' },
  recoveryItem: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 8 },
  recoveryDismiss: { paddingVertical: 14, borderRadius: 14, borderWidth: 1, alignItems: 'center', marginTop: 8 },
  adModal: { width: '90%', borderRadius: 24, padding: 24, alignSelf: 'center', marginBottom: 'auto', marginTop: 'auto' },
  adModalHeader: { alignItems: 'center', gap: 8, marginBottom: 20 },
  adModalTitle: { fontSize: 22, fontFamily: 'Poppins_700Bold' },
  adModalDesc: { fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  adBox: {
    height: 100, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center',
    marginBottom: 20, gap: 6,
  },
  adBoxText: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  adModalActions: { flexDirection: 'row', gap: 12 },
  adCancelBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  adCancelText: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  adWatchBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 12, gap: 6 },
  adWatchText: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#fff' },
  smallBtn: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  layerChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  alignBtn: { width: 40, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  effectRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  togglePill: { width: 40, height: 24, borderRadius: 12, padding: 2 },
  toggleDot: { width: 20, height: 20, borderRadius: 10 },
  miniColor: { width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  miniColorSelected: { borderWidth: 2, borderColor: '#0891B2' },
  stickerGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stickerItem: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  shapeBtn: { width: (SCREEN_WIDTH - 40 - 32 - 30) / 3, height: 65, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  templateGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  templateItem: { width: (SCREEN_WIDTH - 40 - 32 - 24) / 4, marginBottom: 4 },
  templatePreview: { height: 50, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  templateLock: { position: 'absolute', top: 3, right: 3 },
  canvasSizeBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, alignItems: 'center' },
  layerRow: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 6 },
});
