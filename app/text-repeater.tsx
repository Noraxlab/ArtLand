import React, { useState, useMemo } from 'react';
import {
  StyleSheet, Text, View, Pressable, Platform, TextInput,
  ScrollView, Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import { useTheme } from '@/lib/theme';
import { useLanguage } from '@/lib/i18n';

export default function TextRepeaterScreen() {
  const { colors, isDark } = useTheme();
  const { language } = useLanguage();
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const [inputText, setInputText] = useState('');
  const [repeatCount, setRepeatCount] = useState('10');
  const [separator, setSeparator] = useState('newline');
  const [showResult, setShowResult] = useState(false);

  const title = language === 'en' ? 'Text Repeater' : language === 'bn' ? 'টেক্সট রিপিটার' : 'टेक्स्ट रिपीटर';
  const placeholder = language === 'en' ? 'Enter text to repeat...' : language === 'bn' ? 'রিপিট করার টেক্সট লিখুন...' : 'दोहराने के लिए टेक्स्ट लिखें...';

  const separatorOptions = [
    { id: 'newline', label: language === 'en' ? 'New Line' : language === 'bn' ? 'নতুন লাইন' : 'नई लाइन', value: '\n' },
    { id: 'space', label: language === 'en' ? 'Space' : language === 'bn' ? 'স্পেস' : 'स्पेस', value: ' ' },
    { id: 'comma', label: language === 'en' ? 'Comma' : language === 'bn' ? 'কমা' : 'कॉमा', value: ', ' },
    { id: 'none', label: language === 'en' ? 'None' : language === 'bn' ? 'কিছুনা' : 'कोई नहीं', value: '' },
  ];

  const result = useMemo(() => {
    if (!inputText.trim()) return '';
    const count = Math.min(Math.max(parseInt(repeatCount) || 1, 1), 10000);
    const sep = separatorOptions.find(s => s.id === separator)?.value ?? '\n';
    return Array(count).fill(inputText).join(sep);
  }, [inputText, repeatCount, separator]);

  const handleGenerate = () => {
    if (!inputText.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowResult(true);
  };

  const handleCopy = async () => {
    if (result) {
      await Clipboard.setStringAsync(result);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const handleShare = async () => {
    if (result) {
      try { await Share.share({ message: result }); } catch (e) {}
    }
  };

  const quickCounts = ['5', '10', '25', '50', '100', '500'];

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <TextInput
            style={[styles.input, { color: colors.text }]}
            placeholder={placeholder}
            placeholderTextColor={colors.textTertiary}
            value={inputText}
            onChangeText={(t) => { setInputText(t); setShowResult(false); }}
            multiline
            maxLength={1000}
          />
          {inputText.length > 0 && (
            <Pressable onPress={() => { setInputText(''); setShowResult(false); }}>
              <Ionicons name="close-circle" size={20} color={colors.textTertiary} />
            </Pressable>
          )}
        </View>

        <Text style={[styles.sectionLabel, { color: colors.text }]}>
          {language === 'en' ? 'Repeat Count' : language === 'bn' ? 'রিপিট সংখ্যা' : 'दोहराव संख्या'}
        </Text>
        <View style={[styles.countInputWrap, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <Ionicons name="repeat" size={18} color={colors.textTertiary} />
          <TextInput
            style={[styles.countInput, { color: colors.text }]}
            value={repeatCount}
            onChangeText={(t) => { setRepeatCount(t.replace(/[^0-9]/g, '')); setShowResult(false); }}
            keyboardType="numeric"
            maxLength={5}
          />
        </View>

        <View style={styles.quickCountRow}>
          {quickCounts.map(c => (
            <Pressable
              key={c}
              onPress={() => { setRepeatCount(c); setShowResult(false); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
              style={[
                styles.quickCountBtn,
                {
                  backgroundColor: repeatCount === c ? colors.primary : colors.card,
                  borderColor: repeatCount === c ? colors.primary : colors.cardBorder,
                },
              ]}
            >
              <Text style={[styles.quickCountText, { color: repeatCount === c ? '#fff' : colors.text }]}>
                {c}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.sectionLabel, { color: colors.text }]}>
          {language === 'en' ? 'Separator' : language === 'bn' ? 'সেপারেটর' : 'विभाजक'}
        </Text>
        <View style={styles.separatorRow}>
          {separatorOptions.map(s => (
            <Pressable
              key={s.id}
              onPress={() => { setSeparator(s.id); setShowResult(false); }}
              style={[
                styles.separatorBtn,
                {
                  backgroundColor: separator === s.id ? colors.primary : colors.card,
                  borderColor: separator === s.id ? colors.primary : colors.cardBorder,
                },
              ]}
            >
              <Text style={[styles.separatorBtnText, { color: separator === s.id ? '#fff' : colors.text }]}>
                {s.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={handleGenerate}
          style={({ pressed }) => [
            styles.generateBtn,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
          ]}
        >
          <Ionicons name="repeat" size={20} color="#fff" />
          <Text style={styles.generateBtnText}>
            {language === 'en' ? 'Repeat Text' : language === 'bn' ? 'টেক্সট রিপিট করুন' : 'टेक्स्ट दोहराएं'}
          </Text>
        </Pressable>

        {showResult && result.length > 0 && (
          <View style={[styles.resultCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <View style={styles.resultHeader}>
              <Ionicons name="checkmark-circle" size={18} color={colors.success} />
              <Text style={[styles.resultLabel, { color: colors.text }]}>
                {language === 'en' ? 'Result' : language === 'bn' ? 'ফলাফল' : 'परिणाम'}
              </Text>
              <Text style={[styles.charCount, { color: colors.textTertiary }]}>
                {result.length} {language === 'en' ? 'chars' : language === 'bn' ? 'অক্ষর' : 'अक्षर'}
              </Text>
            </View>

            <View style={[styles.resultTextWrap, { backgroundColor: isDark ? '#0F1117' : '#F8FAFB', borderColor: colors.cardBorder }]}>
              <Text style={[styles.resultText, { color: colors.text }]} numberOfLines={15} selectable>
                {result}
              </Text>
            </View>

            <View style={styles.actionRow}>
              <Pressable onPress={handleCopy} style={[styles.actionBtn, { backgroundColor: colors.primary + '18' }]}>
                <Ionicons name="copy-outline" size={18} color={colors.primary} />
                <Text style={[styles.actionBtnText, { color: colors.primary }]}>
                  {language === 'en' ? 'Copy' : language === 'bn' ? 'কপি' : 'कॉपी'}
                </Text>
              </Pressable>
              <Pressable onPress={handleShare} style={[styles.actionBtn, { backgroundColor: colors.primary + '18' }]}>
                <Ionicons name="share-outline" size={18} color={colors.primary} />
                <Text style={[styles.actionBtnText, { color: colors.primary }]}>
                  {language === 'en' ? 'Share' : language === 'bn' ? 'শেয়ার' : 'शेयर'}
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontFamily: 'Poppins_700Bold' },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
    marginBottom: 20,
    marginTop: 8,
    minHeight: 80,
  },
  input: { flex: 1, fontSize: 15, fontFamily: 'Inter_400Regular', textAlignVertical: 'top' },
  sectionLabel: {
    fontSize: 14,
    fontFamily: 'Poppins_600SemiBold',
    marginBottom: 10,
  },
  countInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
    marginBottom: 10,
  },
  countInput: {
    flex: 1,
    fontSize: 18,
    fontFamily: 'Poppins_600SemiBold',
  },
  quickCountRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  quickCountBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  quickCountText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  separatorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  separatorBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  separatorBtnText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  generateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 24,
  },
  generateBtnText: {
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
    color: '#fff',
  },
  resultCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resultLabel: {
    fontSize: 14,
    fontFamily: 'Poppins_600SemiBold',
    flex: 1,
  },
  charCount: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  resultTextWrap: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    maxHeight: 200,
  },
  resultText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    lineHeight: 20,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
  },
  actionBtnText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
});
