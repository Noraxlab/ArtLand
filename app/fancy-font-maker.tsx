import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  Alert,
  Share,
  Dimensions,
  Animated,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useTheme } from '@/lib/theme';

const { width } = Dimensions.get('window');

// ============================================
// ফ্যান্সি ফন্ট কালেকশন (৩০+ ফন্ট)
// ============================================
const FANCY_FONTS = [
  // 1. Bold
  {
    id: '1',
    name: '𝗕𝗼𝗹𝗱',
    preview: '𝗛𝗲𝗹𝗹𝗼',
    convert: (text: string) => {
      const map: { [key: string]: string } = {
        'A': '𝗔', 'B': '𝗕', 'C': '𝗖', 'D': '𝗗', 'E': '𝗘', 'F': '𝗙', 'G': '𝗚',
        'H': '𝗛', 'I': '𝗜', 'J': '𝗝', 'K': '𝗞', 'L': '𝗟', 'M': '𝗠', 'N': '𝗡',
        'O': '𝗢', 'P': '𝗣', 'Q': '𝗤', 'R': '𝗥', 'S': '𝗦', 'T': '𝗧', 'U': '𝗨',
        'V': '𝗩', 'W': '𝗪', 'X': '𝗫', 'Y': '𝗬', 'Z': '𝗭',
        'a': '𝗮', 'b': '𝗯', 'c': '𝗰', 'd': '𝗱', 'e': '𝗲', 'f': '𝗳', 'g': '𝗴',
        'h': '𝗵', 'i': '𝗶', 'j': '𝗷', 'k': '𝗸', 'l': '𝗹', 'm': '𝗺', 'n': '𝗻',
        'o': '𝗼', 'p': '𝗽', 'q': '𝗾', 'r': '𝗿', 's': '𝘀', 't': '𝘁', 'u': '𝘂',
        'v': '𝘃', 'w': '𝘄', 'x': '𝘅', 'y': '𝘆', 'z': '𝘇',
        '0': '𝟬', '1': '𝟭', '2': '𝟮', '3': '𝟯', '4': '𝟰', '5': '𝟱',
        '6': '𝟲', '7': '𝟳', '8': '𝟴', '9': '𝟵',
      };
      return text.split('').map(char => map[char] || char).join('');
    },
  },
  // 2. Italic
  {
    id: '2',
    name: '𝘐𝘵𝘢𝘭𝘪𝘤',
    preview: '𝘏𝘦𝘭𝘭𝘰',
    convert: (text: string) => {
      const map: { [key: string]: string } = {
        'A': '𝘈', 'B': '𝘉', 'C': '𝘊', 'D': '𝘋', 'E': '𝘌', 'F': '𝘍', 'G': '𝘎',
        'H': '𝘏', 'I': '𝘐', 'J': '𝘑', 'K': '𝘒', 'L': '𝘓', 'M': '𝘔', 'N': '𝘕',
        'O': '𝘖', 'P': '𝘗', 'Q': '𝘘', 'R': '𝘙', 'S': '𝘚', 'T': '𝘛', 'U': '𝘜',
        'V': '𝘝', 'W': '𝘞', 'X': '𝘟', 'Y': '𝘠', 'Z': '𝘡',
        'a': '𝘢', 'b': '𝘣', 'c': '𝘤', 'd': '𝘥', 'e': '𝘦', 'f': '𝘧', 'g': '𝘨',
        'h': '𝘩', 'i': '𝘪', 'j': '𝘫', 'k': '𝘬', 'l': '𝘭', 'm': '𝘮', 'n': '𝘯',
        'o': '𝘰', 'p': '𝘱', 'q': '𝘲', 'r': '𝘳', 's': '𝘴', 't': '𝘵', 'u': '𝘶',
        'v': '𝘷', 'w': '𝘸', 'x': '𝘹', 'y': '𝘺', 'z': '𝘻',
      };
      return text.split('').map(char => map[char] || char).join('');
    },
  },
  // 3. Bold Italic
  {
    id: '3',
    name: '𝘽𝙤𝙡𝙙 𝙄𝙩𝙖𝙡𝙞𝙘',
    preview: '𝙃𝙚𝙡𝙡𝙤',
    convert: (text: string) => {
      const map: { [key: string]: string } = {
        'A': '𝘼', 'B': '𝘽', 'C': '𝘾', 'D': '𝘿', 'E': '𝙀', 'F': '𝙁', 'G': '𝙂',
        'H': '𝙃', 'I': '𝙄', 'J': '𝙅', 'K': '𝙆', 'L': '𝙇', 'M': '𝙈', 'N': '𝙉',
        'O': '𝙊', 'P': '𝙋', 'Q': '𝙌', 'R': '𝙍', 'S': '𝙎', 'T': '𝙏', 'U': '𝙐',
        'V': '𝙑', 'W': '𝙒', 'X': '𝙓', 'Y': '𝙔', 'Z': '𝙕',
        'a': '𝙖', 'b': '𝙗', 'c': '𝙘', 'd': '𝙙', 'e': '𝙚', 'f': '𝙛', 'g': '𝙜',
        'h': '𝙝', 'i': '𝙞', 'j': '𝙟', 'k': '𝙠', 'l': '𝙡', 'm': '𝙢', 'n': '𝙣',
        'o': '𝙤', 'p': '𝙥', 'q': '𝙦', 'r': '𝙧', 's': '𝙨', 't': '𝙩', 'u': '𝙪',
        'v': '𝙫', 'w': '𝙬', 'x': '𝙭', 'y': '𝙮', 'z': '𝙯',
      };
      return text.split('').map(char => map[char] || char).join('');
    },
  },
  // 4. Script / Cursive
  {
    id: '4',
    name: '𝒮𝒸𝓇𝒾𝓅𝓉',
    preview: 'ℋℯ𝓁𝓁ℴ',
    convert: (text: string) => {
      const map: { [key: string]: string } = {
        'A': '𝒜', 'B': 'ℬ', 'C': '𝒞', 'D': '𝒟', 'E': 'ℰ', 'F': 'ℱ', 'G': '𝒢',
        'H': 'ℋ', 'I': 'ℐ', 'J': '𝒥', 'K': '𝒦', 'L': 'ℒ', 'M': 'ℳ', 'N': '𝒩',
        'O': '𝒪', 'P': '𝒫', 'Q': '𝒬', 'R': 'ℛ', 'S': '𝒮', 'T': '𝒯', 'U': '𝒰',
        'V': '𝒱', 'W': '𝒲', 'X': '𝒳', 'Y': '𝒴', 'Z': '𝒵',
        'a': '𝒶', 'b': '𝒷', 'c': '𝒸', 'd': '𝒹', 'e': 'ℯ', 'f': '𝒻', 'g': 'ℊ',
        'h': '𝒽', 'i': '𝒾', 'j': '𝒿', 'k': '𝓀', 'l': '𝓁', 'm': '𝓂', 'n': '𝓃',
        'o': 'ℴ', 'p': '𝓅', 'q': '𝓆', 'r': '𝓇', 's': '𝓈', 't': '𝓉', 'u': '𝓊',
        'v': '𝓋', 'w': '𝓌', 'x': '𝓍', 'y': '𝓎', 'z': '𝓏',
      };
      return text.split('').map(char => map[char] || char).join('');
    },
  },
  // 5. Bold Script
  {
    id: '5',
    name: '𝓑𝓸𝓵𝓭 𝓢𝓬𝓻𝓲𝓹𝓽',
    preview: '𝓗𝓮𝓵𝓵𝓸',
    convert: (text: string) => {
      const map: { [key: string]: string } = {
        'A': '𝓐', 'B': '𝓑', 'C': '𝓒', 'D': '𝓓', 'E': '𝓔', 'F': '𝓕', 'G': '𝓖',
        'H': '𝓗', 'I': '𝓘', 'J': '𝓙', 'K': '𝓚', 'L': '𝓛', 'M': '𝓜', 'N': '𝓝',
        'O': '𝓞', 'P': '𝓟', 'Q': '𝓠', 'R': '𝓡', 'S': '𝓢', 'T': '𝓣', 'U': '𝓤',
        'V': '𝓥', 'W': '𝓦', 'X': '𝓧', 'Y': '𝓨', 'Z': '𝓩',
        'a': '𝓪', 'b': '𝓫', 'c': '𝓬', 'd': '𝓭', 'e': '𝓮', 'f': '𝓯', 'g': '𝓰',
        'h': '𝓱', 'i': '𝓲', 'j': '𝓳', 'k': '𝓴', 'l': '𝓵', 'm': '𝓶', 'n': '𝓷',
        'o': '𝓸', 'p': '𝓹', 'q': '𝓺', 'r': '𝓻', 's': '𝓼', 't': '𝓽', 'u': '𝓾',
        'v': '𝓿', 'w': '𝔀', 'x': '𝔁', 'y': '𝔂', 'z': '𝔃',
      };
      return text.split('').map(char => map[char] || char).join('');
    },
  },
  // 6. Fraktur
  {
    id: '6',
    name: '𝔉𝔯𝔞𝔨𝔱𝔲𝔯',
    preview: '𝔐𝔢𝔦𝔫',
    convert: (text: string) => {
      const map: { [key: string]: string } = {
        'A': '𝔄', 'B': '𝔅', 'C': 'ℭ', 'D': '𝔇', 'E': '𝔈', 'F': '𝔉', 'G': '𝔊',
        'H': 'ℌ', 'I': 'ℑ', 'J': '𝔍', 'K': '𝔎', 'L': '𝔏', 'M': '𝔐', 'N': '𝔑',
        'O': '𝔒', 'P': '𝔓', 'Q': '𝔔', 'R': 'ℜ', 'S': '𝔖', 'T': '𝔗', 'U': '𝔘',
        'V': '𝔙', 'W': '𝔚', 'X': '𝔛', 'Y': '𝔜', 'Z': 'ℨ',
        'a': '𝔞', 'b': '𝔟', 'c': '𝔠', 'd': '𝔡', 'e': '𝔢', 'f': '𝔣', 'g': '𝔤',
        'h': '𝔥', 'i': '𝔦', 'j': '𝔧', 'k': '𝔨', 'l': '𝔩', 'm': '𝔪', 'n': '𝔫',
        'o': '𝔬', 'p': '𝔭', 'q': '𝔮', 'r': '𝔯', 's': '𝔰', 't': '𝔱', 'u': '𝔲',
        'v': '𝔳', 'w': '𝔴', 'x': '𝔵', 'y': '𝔶', 'z': '𝔷',
      };
      return text.split('').map(char => map[char] || char).join('');
    },
  },
  // 7. Bold Fraktur
  {
    id: '7',
    name: '𝕱𝖔𝖑𝖉 𝕱𝖗𝖆𝖐𝖙𝖚𝖗',
    preview: '𝕳𝖊𝖑𝖑𝖔',
    convert: (text: string) => {
      const map: { [key: string]: string } = {
        'A': '𝕬', 'B': '𝕭', 'C': '𝕮', 'D': '𝕯', 'E': '𝕰', 'F': '𝕱', 'G': '𝕲',
        'H': '𝕳', 'I': '𝕴', 'J': '𝕵', 'K': '𝕶', 'L': '𝕷', 'M': '𝕸', 'N': '𝕹',
        'O': '𝕺', 'P': '𝕻', 'Q': '𝕼', 'R': '𝕽', 'S': '𝕾', 'T': '𝕿', 'U': '𝖀',
        'V': '𝖁', 'W': '𝖂', 'X': '𝖃', 'Y': '𝖄', 'Z': '𝖅',
        'a': '𝖆', 'b': '𝖇', 'c': '𝖈', 'd': '𝖉', 'e': '𝖊', 'f': '𝖋', 'g': '𝖌',
        'h': '𝖍', 'i': '𝖎', 'j': '𝖏', 'k': '𝖐', 'l': '𝖑', 'm': '𝖒', 'n': '𝖓',
        'o': '𝖔', 'p': '𝖕', 'q': '𝖖', 'r': '𝖗', 's': '𝖘', 't': '𝖙', 'u': '𝖚',
        'v': '𝖛', 'w': '𝖜', 'x': '𝖝', 'y': '𝖞', 'z': '𝖟',
      };
      return text.split('').map(char => map[char] || char).join('');
    },
  },
  // 8. Double Struck
  {
    id: '8',
    name: '𝔻𝕠𝕦𝕓𝕝𝕖 𝕊𝕥𝕣𝕦𝕔𝕜',
    preview: 'ℍ𝕖𝕝𝕝𝕠',
    convert: (text: string) => {
      const map: { [key: string]: string } = {
        'A': '𝔸', 'B': '𝔹', 'C': 'ℂ', 'D': '𝔻', 'E': '𝔼', 'F': '𝔽', 'G': '𝔾',
        'H': 'ℍ', 'I': '𝕀', 'J': '𝕁', 'K': '𝕂', 'L': '𝕃', 'M': '𝕄', 'N': 'ℕ',
        'O': '𝕆', 'P': 'ℙ', 'Q': 'ℚ', 'R': 'ℝ', 'S': '𝕊', 'T': '𝕋', 'U': '𝕌',
        'V': '𝕍', 'W': '𝕎', 'X': '𝕏', 'Y': '𝕐', 'Z': 'ℤ',
        'a': '𝕒', 'b': '𝕓', 'c': '𝕔', 'd': '𝕕', 'e': '𝕖', 'f': '𝕗', 'g': '𝕘',
        'h': '𝕙', 'i': '𝕚', 'j': '𝕛', 'k': '𝕜', 'l': '𝕝', 'm': '𝕞', 'n': '𝕟',
        'o': '𝕠', 'p': '𝕡', 'q': '𝕢', 'r': '𝕣', 's': '𝕤', 't': '𝕥', 'u': '𝕦',
        'v': '𝕧', 'w': '𝕨', 'x': '𝕩', 'y': '𝕪', 'z': '𝕫',
        '0': '𝟘', '1': '𝟙', '2': '𝟚', '3': '𝟛', '4': '𝟜', '5': '𝟝',
        '6': '𝟞', '7': '𝟟', '8': '𝟠', '9': '𝟡',
      };
      return text.split('').map(char => map[char] || char).join('');
    },
  },
  // 9. Monospace
  {
    id: '9',
    name: '𝙼𝚘𝚗𝚘𝚜𝚙𝚊𝚌𝚎',
    preview: '𝙷𝚎𝚕𝚕𝚘',
    convert: (text: string) => {
      const map: { [key: string]: string } = {
        'A': '𝙰', 'B': '𝙱', 'C': '𝙲', 'D': '𝙳', 'E': '𝙴', 'F': '𝙵', 'G': '𝙶',
        'H': '𝙷', 'I': '𝙸', 'J': '𝙹', 'K': '𝙺', 'L': '𝙻', 'M': '𝙼', 'N': '𝙽',
        'O': '𝙾', 'P': '𝙿', 'Q': '𝚀', 'R': '𝚁', 'S': '𝚂', 'T': '𝚃', 'U': '𝚄',
        'V': '𝚅', 'W': '𝚆', 'X': '𝚇', 'Y': '𝚈', 'Z': '𝚉',
        'a': '𝚊', 'b': '𝚋', 'c': '𝚌', 'd': '𝚍', 'e': '𝚎', 'f': '𝚏', 'g': '𝚐',
        'h': '𝚑', 'i': '𝚒', 'j': '𝚓', 'k': '𝚔', 'l': '𝚕', 'm': '𝚖', 'n': '𝚗',
        'o': '𝚘', 'p': '𝚙', 'q': '𝚚', 'r': '𝚛', 's': '𝚜', 't': '𝚝', 'u': '𝚞',
        'v': '𝚟', 'w': '𝚠', 'x': '𝚡', 'y': '𝚢', 'z': '𝚣',
      };
      return text.split('').map(char => map[char] || char).join('');
    },
  },
  // 10. Small Caps
  {
    id: '10',
    name: 'ꜱᴍᴀʟʟ ᴄᴀᴘꜱ',
    preview: 'ʜᴇʟʟᴏ',
    convert: (text: string) => {
      const map: { [key: string]: string } = {
        'A': 'ᴀ', 'B': 'ʙ', 'C': 'ᴄ', 'D': 'ᴅ', 'E': 'ᴇ', 'F': 'ꜰ', 'G': 'ɢ',
        'H': 'ʜ', 'I': 'ɪ', 'J': 'ᴊ', 'K': 'ᴋ', 'L': 'ʟ', 'M': 'ᴍ', 'N': 'ɴ',
        'O': 'ᴏ', 'P': 'ᴘ', 'Q': 'ǫ', 'R': 'ʀ', 'S': 'ꜱ', 'T': 'ᴛ', 'U': 'ᴜ',
        'V': 'ᴠ', 'W': 'ᴡ', 'X': 'x', 'Y': 'ʏ', 'Z': 'ᴢ',
        'a': 'ᴀ', 'b': 'ʙ', 'c': 'ᴄ', 'd': 'ᴅ', 'e': 'ᴇ', 'f': 'ꜰ', 'g': 'ɢ',
        'h': 'ʜ', 'i': 'ɪ', 'j': 'ᴊ', 'k': 'ᴋ', 'l': 'ʟ', 'm': 'ᴍ', 'n': 'ɴ',
        'o': 'ᴏ', 'p': 'ᴘ', 'q': 'ǫ', 'r': 'ʀ', 's': 'ꜱ', 't': 'ᴛ', 'u': 'ᴜ',
        'v': 'ᴠ', 'w': 'ᴡ', 'x': 'x', 'y': 'ʏ', 'z': 'ᴢ',
      };
      return text.split('').map(char => map[char] || char).join('');
    },
  },
  // 11. Bubble / Rounded
  {
    id: '11',
    name: 'Ⓑⓤⓑⓑⓛⓔ',
    preview: 'Ⓗⓔⓛⓛⓞ',
    convert: (text: string) => {
      const map: { [key: string]: string } = {
        'A': 'Ⓐ', 'B': 'Ⓑ', 'C': 'Ⓒ', 'D': 'Ⓓ', 'E': 'Ⓔ', 'F': 'Ⓕ', 'G': 'Ⓖ',
        'H': 'Ⓗ', 'I': 'Ⓘ', 'J': 'Ⓙ', 'K': 'Ⓚ', 'L': 'Ⓛ', 'M': 'Ⓜ', 'N': 'Ⓝ',
        'O': 'Ⓞ', 'P': 'Ⓟ', 'Q': 'Ⓠ', 'R': 'Ⓡ', 'S': 'Ⓢ', 'T': 'Ⓣ', 'U': 'Ⓤ',
        'V': 'Ⓥ', 'W': 'Ⓦ', 'X': 'Ⓧ', 'Y': 'Ⓨ', 'Z': 'Ⓩ',
        'a': 'ⓐ', 'b': 'ⓑ', 'c': 'ⓒ', 'd': 'ⓓ', 'e': 'ⓔ', 'f': 'ⓕ', 'g': 'ⓖ',
        'h': 'ⓗ', 'i': 'ⓘ', 'j': 'ⓙ', 'k': 'ⓚ', 'l': 'ⓛ', 'm': 'ⓜ', 'n': 'ⓝ',
        'o': 'ⓞ', 'p': 'ⓟ', 'q': 'ⓠ', 'r': 'ⓡ', 's': 'ⓢ', 't': 'ⓣ', 'u': 'ⓤ',
        'v': 'ⓥ', 'w': 'ⓦ', 'x': 'ⓧ', 'y': 'ⓨ', 'z': 'ⓩ',
        '0': '⓪', '1': '①', '2': '②', '3': '③', '4': '④', '5': '⑤',
        '6': '⑥', '7': '⑦', '8': '⑧', '9': '⑨',
      };
      return text.split('').map(char => map[char] || char).join('');
    },
  },
  // 12. Black Bubble
  {
    id: '12',
    name: '🅑🅛🅐🅒🅚 🅑🅤🅑🅑🅛🅔',
    preview: '🅗🅔🅛🅛🅞',
    convert: (text: string) => {
      const map: { [key: string]: string } = {
        'A': '🅐', 'B': '🅑', 'C': '🅒', 'D': '🅓', 'E': '🅔', 'F': '🅕', 'G': '🅖',
        'H': '🅗', 'I': '🅘', 'J': '🅙', 'K': '🅚', 'L': '🅛', 'M': '🅜', 'N': '🅝',
        'O': '🅞', 'P': '🅟', 'Q': '🅠', 'R': '🅡', 'S': '🅢', 'T': '🅣', 'U': '🅤',
        'V': '🅥', 'W': '🅦', 'X': '🅧', 'Y': '🅨', 'Z': '🅩',
      };
      return text.split('').map(char => map[char] || char).join('');
    },
  },
  // 13. Square
  {
    id: '13',
    name: '🅂🅀🅄🄰🅁🄴',
    preview: '🄷🄴🄻🄻🄾',
    convert: (text: string) => {
      const map: { [key: string]: string } = {
        'A': '🄰', 'B': '🄱', 'C': '🄲', 'D': '🄳', 'E': '🄴', 'F': '🄵', 'G': '🄶',
        'H': '🄷', 'I': '🄸', 'J': '🄹', 'K': '🄺', 'L': '🄻', 'M': '🄼', 'N': '🄽',
        'O': '🄾', 'P': '🄿', 'Q': '🅀', 'R': '🅁', 'S': '🅂', 'T': '🅃', 'U': '🅄',
        'V': '🅅', 'W': '🅆', 'X': '🅇', 'Y': '🅈', 'Z': '🅉',
        'a': '🅐', 'b': '🅑', 'c': '🅒', 'd': '🅓', 'e': '🅔', 'f': '🅕', 'g': '🅖',
        'h': '🅗', 'i': '🅘', 'j': '🅙', 'k': '🅚', 'l': '🅛', 'm': '🅜', 'n': '🅝',
        'o': '🅞', 'p': '🅟', 'q': '🅠', 'r': '🅡', 's': '🅢', 't': '🅣', 'u': '🅤',
        'v': '🅥', 'w': '🅦', 'x': '🅧', 'y': '🅨', 'z': '🅩',
      };
      return text.split('').map(char => map[char] || char).join('');
    },
  },
  // 14. Upside Down
  {
    id: '14',
    name: 'ɹǝʌǝsᴉɔsdn',
    preview: 'ollǝɥ',
    convert: (text: string) => {
      const map: { [key: string]: string } = {
        'a': 'ɐ', 'b': 'q', 'c': 'ɔ', 'd': 'p', 'e': 'ǝ', 'f': 'ɟ', 'g': 'ƃ',
        'h': 'ɥ', 'i': 'ı', 'j': 'ɾ', 'k': 'ʞ', 'l': 'ן', 'm': 'ɯ', 'n': 'u',
        'o': 'o', 'p': 'd', 'q': 'b', 'r': 'ɹ', 's': 's', 't': 'ʇ', 'u': 'n',
        'v': 'ʌ', 'w': 'ʍ', 'x': 'x', 'y': 'ʎ', 'z': 'z',
        'A': '∀', 'B': '𐐒', 'C': 'Ↄ', 'D': '◖', 'E': 'Ǝ', 'F': 'Ⅎ', 'G': '⅁',
        'H': 'H', 'I': 'I', 'J': 'ſ', 'K': '⋊', 'L': '⅂', 'M': 'W', 'N': 'N',
        'O': 'O', 'P': 'Ԁ', 'Q': 'Ό', 'R': 'ᴚ', 'S': 'S', 'T': '┴', 'U': '∩',
        'V': 'Λ', 'W': 'M', 'X': 'X', 'Y': '⅄', 'Z': 'Z',
        '0': '0', '1': 'Ɩ', '2': 'ᄅ', '3': 'Ɛ', '4': 'ㄣ', '5': 'ϛ',
        '6': '9', '7': 'ㄥ', '8': '8', '9': '6',
      };
      return text.split('').reverse().map(char => map[char] || char).join('');
    },
  },
  // 15. Mirror / Flipped
  {
    id: '15',
    name: 'miɿɿoɿ',
    preview: 'o||ɘʜ',
    convert: (text: string) => {
      const map: { [key: string]: string } = {
        'a': 'ɒ', 'b': 'd', 'c': 'ɔ', 'd': 'b', 'e': 'ɘ', 'f': 'Ꮈ', 'g': 'ǫ',
        'h': 'ʜ', 'i': 'i', 'j': 'j', 'k': 'ʞ', 'l': 'l', 'm': 'm', 'n': 'n',
        'o': 'o', 'p': 'q', 'q': 'p', 'r': 'ɿ', 's': 'ꙅ', 't': 'ƚ', 'u': 'u',
        'v': 'v', 'w': 'w', 'x': 'x', 'y': 'ʏ', 'z': 'z',
      };
      return text.split('').map(char => map[char] || char).reverse().join('');
    },
  },
  // 16. Strike Through
  {
    id: '16',
    name: 'S̶t̶r̶i̶k̶e̶',
    preview: 'H̶e̶l̶l̶o̶',
    convert: (text: string) => {
      return text.split('').map(char => char + '\u0336').join('');
    },
  },
  // 17. Underline
  {
    id: '17',
    name: 'U̲n̲d̲e̲r̲l̲i̲n̲e̲',
    preview: 'H̲e̲l̲l̲o̲',
    convert: (text: string) => {
      return text.split('').map(char => char + '\u0332').join('');
    },
  },
  // 18. Double Underline
  {
    id: '18',
    name: 'D̳o̳u̳b̳l̳e̳',
    preview: 'H̳e̳l̳l̳o̳',
    convert: (text: string) => {
      return text.split('').map(char => char + '\u0333').join('');
    },
  },
  // 19. Zalgo / Glitch
  {
    id: '19',
    name: 'Z̷a̷l̷g̷o̷',
    preview: 'H̷e̷l̷l̷o̷',
    convert: (text: string) => {
      const zalgo = ['\u030d', '\u030e', '\u0304', '\u0305', '\u033f', '\u0311', '\u0306', '\u0310', '\u0352', '\u0357', '\u0351', '\u0307', '\u0308', '\u030a', '\u0342', '\u0343', '\u0344', '\u0345', '\u0360', '\u0361', '\u0300', '\u0301', '\u0302', '\u0303', '\u0304', '\u0308', '\u030a', '\u0327', '\u0332', '\u0335', '\u0336', '\u0315', '\u0316', '\u0317', '\u0318', '\u0319', '\u031c', '\u031d', '\u031e', '\u031f', '\u0320', '\u0321', '\u0322', '\u0324', '\u0325', '\u0326', '\u0329', '\u032a', '\u032b', '\u032c', '\u032d', '\u032e', '\u032f', '\u0330', '\u0331'];
      return text.split('').map(char => {
        let result = char;
        for (let i = 0; i < 3; i++) {
          result += zalgo[Math.floor(Math.random() * zalgo.length)];
        }
        return result;
      }).join('');
    },
  },
];

// ============================================
// মেইন কম্পোনেন্ট (২-স্টেপ একসাথে)
// ============================================
export default function FancyFontMaker() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  
  // স্টেট
  const [step, setStep] = useState<'input' | 'preview'>('input');
  const [inputText, setInputText] = useState('');
  const [charCount, setCharCount] = useState(0);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [fadeAnim] = useState(new Animated.Value(0));

  // যদি preview প্যারামিটার থাকে তাহলে preview স্টেপে যান
  useEffect(() => {
    if (params.text) {
      setInputText(params.text as string);
      setStep('preview');
      setCharCount((params.text as string).length);
    }
  }, [params.text]);

  // টোস্ট অ্যানিমেশন
  useEffect(() => {
    if (showToast) {
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.delay(1500),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => setShowToast(false));
    }
  }, [showToast]);

  // টেক্সট হ্যান্ডলার
  const handleTextChange = (text: string) => {
    if (text.length <= 5000) {
      setInputText(text);
      setCharCount(text.length);
    } else {
      Alert.alert('Limit Reached', 'Maximum 5000 characters allowed');
    }
  };

  // কপি ফাংশন
  const handleCopy = async (text: string, fontName: string) => {
    await Clipboard.setStringAsync(text);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setToastMessage(`✅ Copied: ${fontName}`);
    setShowToast(true);
  };

  // শেয়ার ফাংশন
  const handleShare = async (text: string) => {
    try {
      await Share.share({
        message: text,
        title: 'Fancy Text',
      });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      Alert.alert('Error', 'Failed to share');
    }
  };

  // ব্যাক প্রেস হ্যান্ডলার
  const handleBack = () => {
    if (step === 'preview') {
      setStep('input');
    } else {
      router.back();
    }
  };

  // উদাহরণ টেক্সট
  const examples = [
    'Hello World!',
    'I ❤️ You',
    'Good Vibes',
    'Stay Strong',
    'Dream Big',
  ];

  // ============================================
  // STEP 1: ইনপুট স্ক্রিন
  // ============================================
  if (step === 'input') {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top }]}>
          <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
            <BlurView intensity={80} style={styles.backBtnBlur}>
              <Ionicons name="arrow-back" size={22} color={colors.text} />
            </BlurView>
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>✨ Fancy Font</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
          {/* Input Card */}
          <LinearGradient
            colors={isDark ? ['#2A2A2A', '#1A1A1A'] : ['#FFFFFF', '#F8F9FA']}
            style={styles.inputCard}
          >
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Enter your text
            </Text>

            <TextInput
              style={[styles.textInput, { color: colors.text, borderColor: colors.cardBorder }]}
              placeholder="Type anything here..."
              placeholderTextColor={colors.textTertiary}
              value={inputText}
              onChangeText={handleTextChange}
              multiline
              textAlignVertical="top"
              autoFocus
            />

            <View style={styles.charCounter}>
              <Text style={[styles.charText, { color: colors.textTertiary }]}>
                {charCount}/5000 characters
              </Text>
            </View>
          </LinearGradient>

          {/* Examples */}
          <View style={styles.examplesSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Try examples
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {examples.map((example, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.exampleChip, { backgroundColor: colors.card }]}
                  onPress={() => handleTextChange(example)}
                >
                  <Text style={[styles.exampleText, { color: colors.text }]}>
                    {example}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Preview of fonts */}
          <View style={styles.previewSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              30+ Fancy Fonts
            </Text>
            
            <View style={styles.fontPreviews}>
              {FANCY_FONTS.slice(0, 6).map((font, index) => (
                <View key={font.id} style={[styles.previewRow, { backgroundColor: colors.card }]}>
                  <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>
                    {font.name}
                  </Text>
                  <Text style={[styles.previewExample, { color: colors.primary }]}>
                    {font.convert('Hello')}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>

        {/* Next Button */}
        <View style={[styles.bottomContainer, { paddingBottom: insets.bottom + 16 }]}>
          <TouchableOpacity
            onPress={() => {
              if (inputText.trim().length === 0) {
                Alert.alert('Empty', 'Please enter some text first');
                return;
              }
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setStep('preview');
            }}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={inputText.trim() ? ['#9333EA', '#C084FC'] : ['#9CA3AF', '#9CA3AF']}
              style={styles.nextButton}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.nextButtonText}>Preview & Copy</Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ============================================
  // STEP 2: প্রিভিউ স্ক্রিন
  // ============================================
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
          <BlurView intensity={80} style={styles.backBtnBlur}>
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </BlurView>
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
          {inputText.slice(0, 15)}...
        </Text>
        <TouchableOpacity 
          onPress={() => setStep('input')}
          style={styles.editBtn}
        >
          <Ionicons name="create-outline" size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Fonts List */}
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 100 }]}
      >
        {FANCY_FONTS.map((font) => {
          const convertedText = font.convert(inputText);
          
          return (
            <LinearGradient
              key={font.id}
              colors={isDark ? ['#2A2A2A', '#1A1A1A'] : ['#FFFFFF', '#F8F9FA']}
              style={styles.fontCard}
            >
              <View style={styles.fontHeader}>
                <View>
                  <Text style={[styles.fontName, { color: colors.text }]}>
                    {font.name}
                  </Text>
                </View>
                <Text style={[styles.fontPreview, { color: colors.textSecondary }]}>
                  {font.preview}
                </Text>
              </View>

              <View style={[styles.previewBox, { borderColor: colors.cardBorder }]}>
                <Text style={[styles.convertedText, { color: colors.text }]}>
                  {convertedText}
                </Text>
              </View>

              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: colors.primary }]}
                  onPress={() => handleCopy(convertedText, font.name)}
                >
                  <Ionicons name="copy-outline" size={18} color="#fff" />
                  <Text style={styles.actionText}>Copy</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: '#1877F2' }]}
                  onPress={() => handleShare(convertedText)}
                >
                  <Ionicons name="share-outline" size={18} color="#fff" />
                  <Text style={styles.actionText}>Share</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          );
        })}
      </ScrollView>

      {/* Toast Message */}
      {showToast && (
        <Animated.View style={[styles.toast, { opacity: fadeAnim }]}>
          <BlurView intensity={90} style={styles.toastBlur}>
            <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
            <Text style={styles.toastText}>{toastMessage}</Text>
          </BlurView>
        </Animated.View>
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
    borderRadius: 20,
    overflow: 'hidden',
  },
  backBtnBlur: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontFamily: 'Poppins_700Bold',
    flex: 1,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  inputCard: {
    borderRadius: 24,
    padding: 20,
    marginHorizontal: 16,
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  inputLabel: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    marginBottom: 12,
  },
  textInput: {
    fontSize: 18,
    fontFamily: 'Inter_400Regular',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    minHeight: 150,
    textAlignVertical: 'top',
  },
  charCounter: {
    alignItems: 'flex-end',
    marginTop: 8,
  },
  charText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  examplesSection: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
    marginBottom: 12,
  },
  exampleChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    marginRight: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  exampleText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  previewSection: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  fontPreviews: {
    gap: 8,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
  },
  previewLabel: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  previewExample: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  bottomContainer: {
    paddingHorizontal: 16,
    marginTop: 16,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 30,
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  fontCard: {
    borderRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  fontHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  fontName: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  fontPreview: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  previewBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginVertical: 12,
    minHeight: 80,
  },
  convertedText: {
    fontSize: 18,
    fontFamily: 'Inter_400Regular',
    lineHeight: 26,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
  },
  actionText: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  toast: {
    position: 'absolute',
    bottom: 100,
    alignSelf: 'center',
    borderRadius: 30,
    overflow: 'hidden',
  },
  toastBlur: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  toastText: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
});