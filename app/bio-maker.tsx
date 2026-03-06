import React, { useState, useCallback, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import { useTheme } from '@/lib/theme';
import { useLanguage } from '@/lib/i18n';

const { width } = require('react-native').Dimensions.get('window');

// ============================================
// ইউনিকোড ফ্যান্সি টেক্সট কনভার্টার ফাংশন
// ============================================
const fancyTextConverter = {
  // বোল্ড
  bold: (text: string) => {
    const boldMap: { [key: string]: string } = {
      'A': '𝗔', 'B': '𝗕', 'C': '𝗖', 'D': '𝗗', 'E': '𝗘', 'F': '𝗙', 'G': '𝗚',
      'H': '𝗛', 'I': '𝗜', 'J': '𝗝', 'K': '𝗞', 'L': '𝗟', 'M': '𝗠', 'N': '𝗡',
      'O': '𝗢', 'P': '𝗣', 'Q': '𝗤', 'R': '𝗥', 'S': '𝗦', 'T': '𝗧', 'U': '𝗨',
      'V': '𝗩', 'W': '𝗪', 'X': '𝗫', 'Y': '𝗬', 'Z': '𝗭',
      'a': '𝗮', 'b': '𝗯', 'c': '𝗰', 'd': '𝗱', 'e': '𝗲', 'f': '𝗳', 'g': '𝗴',
      'h': '𝗵', 'i': '𝗶', 'j': '𝗷', 'k': '𝗸', 'l': '𝗹', 'm': '𝗺', 'n': '𝗻',
      'o': '𝗼', 'p': '𝗽', 'q': '𝗾', 'r': '𝗿', 's': '𝘀', 't': '𝘁', 'u': '𝘂',
      'v': '𝘃', 'w': '𝘄', 'x': '𝘅', 'y': '𝘆', 'z': '𝘇',
    };
    return text.split('').map(char => boldMap[char] || char).join('');
  },

  // ইটালিক
  italic: (text: string) => {
    const italicMap: { [key: string]: string } = {
      'A': '𝘈', 'B': '𝘉', 'C': '𝘊', 'D': '𝘋', 'E': '𝘌', 'F': '𝘍', 'G': '𝘎',
      'H': '𝘏', 'I': '𝘐', 'J': '𝘑', 'K': '𝘒', 'L': '𝘓', 'M': '𝘔', 'N': '𝘕',
      'O': '𝘖', 'P': '𝘗', 'Q': '𝘘', 'R': '𝘙', 'S': '𝘚', 'T': '𝘛', 'U': '𝘜',
      'V': '𝘝', 'W': '𝘞', 'X': '𝘟', 'Y': '𝘠', 'Z': '𝘡',
      'a': '𝘢', 'b': '𝘣', 'c': '𝘤', 'd': '𝘥', 'e': '𝘦', 'f': '𝘧', 'g': '𝘨',
      'h': '𝘩', 'i': '𝘪', 'j': '𝘫', 'k': '𝘬', 'l': '𝘭', 'm': '𝘮', 'n': '𝘯',
      'o': '𝘰', 'p': '𝘱', 'q': '𝘲', 'r': '𝘳', 's': '𝘴', 't': '𝘵', 'u': '𝘶',
      'v': '𝘷', 'w': '𝘸', 'x': '𝘹', 'y': '𝘺', 'z': '𝘻',
    };
    return text.split('').map(char => italicMap[char] || char).join('');
  },

  // মনোস্পেস
  monospace: (text: string) => {
    const monoMap: { [key: string]: string } = {
      'A': '𝙰', 'B': '𝙱', 'C': '𝙲', 'D': '𝙳', 'E': '𝙴', 'F': '𝙵', 'G': '𝙶',
      'H': '𝙷', 'I': '𝙸', 'J': '𝙹', 'K': '𝙺', 'L': '𝙻', 'M': '𝙼', 'N': '𝙽',
      'O': '𝙾', 'P': '𝙿', 'Q': '𝚀', 'R': '𝚁', 'S': '𝚂', 'T': '𝚃', 'U': '𝚄',
      'V': '𝚅', 'W': '𝚆', 'X': '𝚇', 'Y': '𝚈', 'Z': '𝚉',
      'a': '𝚊', 'b': '𝚋', 'c': '𝚌', 'd': '𝚍', 'e': '𝚎', 'f': '𝚏', 'g': '𝚐',
      'h': '𝚑', 'i': '𝚒', 'j': '𝚓', 'k': '𝚔', 'l': '𝚕', 'm': '𝚖', 'n': '𝚗',
      'o': '𝚘', 'p': '𝚙', 'q': '𝚚', 'r': '𝚛', 's': '𝚜', 't': '𝚝', 'u': '𝚞',
      'v': '𝚟', 'w': '𝚠', 'x': '𝚡', 'y': '𝚢', 'z': '𝚣',
    };
    return text.split('').map(char => monoMap[char] || char).join('');
  },

  // ডাবল স্ট্রোক
  doubleStroke: (text: string) => {
    const doubleMap: { [key: string]: string } = {
      'A': '𝔸', 'B': '𝔹', 'C': 'ℂ', 'D': '𝔻', 'E': '𝔼', 'F': '𝔽', 'G': '𝔾',
      'H': 'ℍ', 'I': '𝕀', 'J': '𝕁', 'K': '𝕂', 'L': '𝕃', 'M': '𝕄', 'N': 'ℕ',
      'O': '𝕆', 'P': 'ℙ', 'Q': 'ℚ', 'R': 'ℝ', 'S': '𝕊', 'T': '𝕋', 'U': '𝕌',
      'V': '𝕍', 'W': '𝕎', 'X': '𝕏', 'Y': '𝕐', 'Z': 'ℤ',
      'a': '𝕒', 'b': '𝕓', 'c': '𝕔', 'd': '𝕕', 'e': '𝕖', 'f': '𝕗', 'g': '𝕘',
      'h': '𝕙', 'i': '𝕚', 'j': '𝕛', 'k': '𝕜', 'l': '𝕝', 'm': '𝕞', 'n': '𝕟',
      'o': '𝕠', 'p': '𝕡', 'q': '𝕢', 'r': '𝕣', 's': '𝕤', 't': '𝕥', 'u': '𝕥',
      'v': '𝕧', 'w': '𝕨', 'x': '𝕩', 'y': '𝕪', 'z': '𝕫',
    };
    return text.split('').map(char => doubleMap[char] || char).join('');
  },

  // স্ক্রিপ্ট
  script: (text: string) => {
    const scriptMap: { [key: string]: string } = {
      'A': '𝒜', 'B': 'ℬ', 'C': '𝒞', 'D': '𝒟', 'E': 'ℰ', 'F': 'ℱ', 'G': '𝒢',
      'H': 'ℋ', 'I': 'ℐ', 'J': '𝒥', 'K': '𝒦', 'L': 'ℒ', 'M': 'ℳ', 'N': '𝒩',
      'O': '𝒪', 'P': '𝒫', 'Q': '𝒬', 'R': 'ℛ', 'S': '𝒮', 'T': '𝒯', 'U': '𝒰',
      'V': '𝒱', 'W': '𝒲', 'X': '𝒳', 'Y': '𝒴', 'Z': '𝒵',
      'a': '𝒶', 'b': '𝒷', 'c': '𝒸', 'd': '𝒹', 'e': 'ℯ', 'f': '𝒻', 'g': 'ℊ',
      'h': '𝒽', 'i': '𝒾', 'j': '𝒿', 'k': '𝓀', 'l': '𝓁', 'm': '𝓂', 'n': '𝓃',
      'o': 'ℴ', 'p': '𝓅', 'q': '𝓆', 'r': '𝓇', 's': '𝓈', 't': '𝓉', 'u': '𝓊',
      'v': '𝓋', 'w': '𝓌', 'x': '𝓍', 'y': '𝓎', 'z': '𝓏',
    };
    return text.split('').map(char => scriptMap[char] || char).join('');
  },

  // সার্কেল
  circled: (text: string) => {
    const circleMap: { [key: string]: string } = {
      'A': 'Ⓐ', 'B': 'Ⓑ', 'C': 'Ⓒ', 'D': 'Ⓓ', 'E': 'Ⓔ', 'F': 'Ⓕ', 'G': 'Ⓖ',
      'H': 'Ⓗ', 'I': 'Ⓘ', 'J': 'Ⓙ', 'K': 'Ⓚ', 'L': 'Ⓛ', 'M': 'Ⓜ', 'N': 'Ⓝ',
      'O': 'Ⓞ', 'P': 'Ⓟ', 'Q': 'Ⓠ', 'R': 'Ⓡ', 'S': 'Ⓢ', 'T': 'Ⓣ', 'U': 'Ⓤ',
      'V': 'Ⓥ', 'W': 'Ⓦ', 'X': 'Ⓧ', 'Y': 'Ⓨ', 'Z': 'Ⓩ',
      'a': 'ⓐ', 'b': 'ⓑ', 'c': 'ⓒ', 'd': 'ⓓ', 'e': 'ⓔ', 'f': 'ⓕ', 'g': 'ⓖ',
      'h': 'ⓗ', 'i': 'ⓘ', 'j': 'ⓙ', 'k': 'ⓚ', 'l': 'ⓛ', 'm': 'ⓜ', 'n': 'ⓝ',
      'o': 'ⓞ', 'p': 'ⓟ', 'q': 'ⓠ', 'r': 'ⓡ', 's': 'ⓢ', 't': 'ⓣ', 'u': 'ⓤ',
      'v': 'ⓥ', 'w': 'ⓦ', 'x': 'ⓧ', 'y': 'ⓨ', 'z': 'ⓩ',
    };
    return text.split('').map(char => circleMap[char] || char).join('');
  },
};

// ============================================
// বায়ো টেমপ্লেট কালেকশন
// ============================================
const BIO_TEMPLATES = [
  // টেমপ্লেট ১ - বোল্ড স্টাইল
  {
    id: '1',
    name: '𝗕𝗼𝗹𝗱 𝗦𝘁𝘆𝗹𝗲',
    category: 'stylish',
    style: 'bold',
    code: `{name}
{quote}
📸 {instagram}`,
  },

  // টেমপ্লেট ২ - ইটালিক স্টাইল
  {
    id: '2',
    name: '𝘐𝘵𝘢𝘭𝘪𝘤 𝘚𝘵𝘺𝘭𝘦',
    category: 'stylish',
    style: 'italic',
    code: `{name}
{quote}
✨ Dreamer | Creator | Achiever`,
  },

  // টেমপ্লেট ৩ - স্ক্রিপ্ট স্টাইল
  {
    id: '3',
    name: '𝒮𝒸𝓇𝒾𝓅𝓉',
    category: 'stylish',
    style: 'script',
    code: `{name}
💕 "{quote}"
🌸 Living beautifully`,
  },

  // টেমপ্লেট ৪ - মনোস্পেস স্টাইল
  {
    id: '4',
    name: '𝙼𝚘𝚗𝚘𝚜𝚙𝚊𝚌𝚎',
    category: 'gaming',
    style: 'monospace',
    code: `╔══════════════╗
║ {name}        ║
║ {quote}       ║
╚══════════════╝`,
  },

  // টেমপ্লেট ৫ - ডাবল স্ট্রোক
  {
    id: '5',
    name: '𝔻𝕠𝕦𝕓𝕝𝕖',
    category: 'professional',
    style: 'doubleStroke',
    code: `{name}
💼 {title} at {company}
📧 {email}`,
  },

  // টেমপ্লেট ৬ - সার্কেল স্টাইল
  {
    id: '6',
    name: 'Ⓒⓘⓡⓒⓛⓔⓓ',
    category: 'funny',
    style: 'circled',
    code: `{name}
💬 {quote}
😂 Professional Procrastinator`,
  },

  // টেমপ্লেট ৭ - গেমিং
  {
    id: '7',
    name: '🎮 Gamer Pro',
    category: 'gaming',
    style: 'bold',
    code: `⚡ {name} | Level {level}
🎯 Main: Sniper
🏆 K/D: 2.5 | Wins: 500
💬 "{quote}"`,
  },

  // টেমপ্লেট ৮ - রোমান্টিক
  {
    id: '8',
    name: '💕 Romantic',
    category: 'romantic',
    style: 'script',
    code: `{name}
💖 "{quote}"
🌹 Yours truly
📸 {instagram}`,
  },

  // টেমপ্লেট ৯ - প্রফেশনাল
  {
    id: '9',
    name: '👔 Professional',
    category: 'professional',
    style: 'doubleStroke',
    code: `{name} | {title}
🏢 {company}
💼 "{quote}"
📧 {email}`,
  },

  // টেমপ্লেট ১০ - মোটিভেশনাল
  {
    id: '10',
    name: '🚀 Motivational',
    category: 'motivational',
    style: 'bold',
    code: `🔥 {name}
⚡ "{quote}"
💪 Hustle | Grind | Success
🎯 Goals: {goals}`,
  },
];

// ক্যাটাগরি
const CATEGORIES = ['all', 'stylish', 'gaming', 'romantic', 'professional', 'motivational', 'funny'];

// ============================================
// মেইন কম্পোনেন্ট
// ============================================
export default function BioMakerScreen() {
  const { colors, isDark } = useTheme();
  const { language } = useLanguage();
  const insets = useSafeAreaInsets();

  // স্টেট
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const toastTimer = useRef<any>(null);

  // ফর্ম ডাটা
  const [formData, setFormData] = useState({
    name: '',
    quote: '',
    instagram: '',
    level: '100',
    title: 'Developer',
    company: 'Tech Corp',
    email: '',
    goals: 'Success',
  });

  // ফ্যান্সি টেক্সট জেনারেট
  const generateFancyText = useCallback((text: string, style: string) => {
    if (!text) return text;
    
    switch(style) {
      case 'bold':
        return fancyTextConverter.bold(text);
      case 'italic':
        return fancyTextConverter.italic(text);
      case 'monospace':
        return fancyTextConverter.monospace(text);
      case 'doubleStroke':
        return fancyTextConverter.doubleStroke(text);
      case 'script':
        return fancyTextConverter.script(text);
      case 'circled':
        return fancyTextConverter.circled(text);
      default:
        return text;
    }
  }, []);

  // বায়ো জেনারেট
  const generateBio = useCallback((template: typeof BIO_TEMPLATES[0]) => {
    let bio = template.code;
    
    // প্লেসহোল্ডার রিপ্লেস
    Object.entries(formData).forEach(([key, value]) => {
      const placeholder = `{${key}}`;
      bio = bio.replace(new RegExp(placeholder, 'g'), value || `[${key}]`);
    });

    // প্রতিটি লাইনে ফ্যান্সি টেক্সট অ্যাপ্লাই
    const lines = bio.split('\n');
    const fancyLines = lines.map(line => {
      if (line.trim()) {
        return generateFancyText(line, template.style);
      }
      return line;
    });

    return fancyLines.join('\n');
  }, [formData, generateFancyText]);

  // কপি ফাংশন
  const handleCopy = useCallback(async (template: typeof BIO_TEMPLATES[0]) => {
    const generatedBio = generateBio(template);
    
    try {
      await Clipboard.setStringAsync(generatedBio);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      setToastMessage('✅ Bio copied with fancy style!');
      setShowToast(true);
      
      if (toastTimer.current) clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => setShowToast(false), 2000);
    } catch (error) {
      Alert.alert('Error', 'Failed to copy');
    }
  }, [generateBio]);

  // ফর্ম আপডেট
  const updateFormData = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  // ফিল্টার করা টেমপ্লেট
  const filteredTemplates = selectedCategory === 'all'
    ? BIO_TEMPLATES
    : BIO_TEMPLATES.filter(t => t.category === selectedCategory);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* হেডার */}
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>✨ Fancy Bio Maker</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ফর্ম সেকশন */}
        <View style={styles.formSection}>
          <View style={[styles.card, { backgroundColor: colors.card }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>📝 Your Info</Text>
            
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Your Name</Text>
              <View style={[styles.inputWrapper, { backgroundColor: colors.background }]}>
                <Ionicons name="person-outline" size={18} color={colors.primary} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="Enter your name"
                  placeholderTextColor={colors.textTertiary}
                  value={formData.name}
                  onChangeText={(val) => updateFormData('name', val)}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Your Quote</Text>
              <View style={[styles.inputWrapper, { backgroundColor: colors.background }]}>
                <Ionicons name="chatbubble-outline" size={18} color={colors.primary} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="Add a cool quote"
                  placeholderTextColor={colors.textTertiary}
                  value={formData.quote}
                  onChangeText={(val) => updateFormData('quote', val)}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Instagram</Text>
              <View style={[styles.inputWrapper, { backgroundColor: colors.background }]}>
                <Ionicons name="logo-instagram" size={18} color={colors.primary} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="@username"
                  placeholderTextColor={colors.textTertiary}
                  value={formData.instagram}
                  onChangeText={(val) => updateFormData('instagram', val)}
                />
              </View>
            </View>
          </View>

          {/* ক্যাটাগরি */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryBtn,
                  { backgroundColor: selectedCategory === cat ? colors.primary : colors.card }
                ]}
                onPress={() => {
                  setSelectedCategory(cat);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
              >
                <Text style={[
                  styles.categoryText,
                  { color: selectedCategory === cat ? '#fff' : colors.text }
                ]}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* টেমপ্লেট */}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Available Bios ({filteredTemplates.length})
          </Text>

          {filteredTemplates.map((template) => {
            const previewBio = generateBio(template);
            
            return (
              <View key={template.id} style={[styles.templateCard, { backgroundColor: colors.card }]}>
                <View style={styles.templateHeader}>
                  <View style={[styles.templateIcon, { backgroundColor: colors.primary + '20' }]}>
                    <Text style={styles.templateIconText}>{template.name[0]}</Text>
                  </View>
                  <View>
                    <Text style={[styles.templateName, { color: colors.text }]}>
                      {template.name}
                    </Text>
                    <View style={[styles.categoryBadge, { backgroundColor: colors.primary + '20' }]}>
                      <Text style={[styles.categoryBadgeText, { color: colors.primary }]}>
                        {template.category}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={[styles.previewBox, { backgroundColor: colors.background }]}>
                  <Text style={[styles.previewText, { color: colors.text }]}>
                    {previewBio}
                  </Text>
                </View>

                <TouchableOpacity
                  style={[styles.copyBtn, { backgroundColor: colors.primary }]}
                  onPress={() => handleCopy(template)}
                >
                  <Ionicons name="copy-outline" size={18} color="#fff" />
                  <Text style={styles.copyBtnText}>Copy Fancy Bio</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* টোস্ট */}
      {showToast && (
        <View style={[styles.toast, { backgroundColor: '#10B981' }]}>
          <Ionicons name="checkmark-circle" size={20} color="#fff" />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

// ============================================
// স্টাইলস
// ============================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontFamily: 'Poppins_700Bold',
  },
  formSection: {
    paddingHorizontal: 16,
  },
  card: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
    marginBottom: 12,
  },
  inputGroup: {
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    marginBottom: 4,
    marginLeft: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    padding: 0,
  },
  categoryScroll: {
    marginBottom: 16,
  },
  categoryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  categoryText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
    marginBottom: 12,
  },
  templateCard: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  templateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  templateIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  templateIconText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  templateName: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 4,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  categoryBadgeText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'uppercase',
  },
  previewBox: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  previewText: {
    fontSize: 14,
    lineHeight: 22,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
  },
  copyBtnText: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  toast: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  toastText: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
});