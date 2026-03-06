import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

export interface ToolItem {
  id: string;
  name: {
    en: string;
    bn: string;
    hi: string;
  };
  description: {
    en: string;
    bn: string;
    hi: string;
  };
  icon: string;
  iconType: 'ionicon' | 'material';
  gradient: string[];
  route: string;
  isNew?: boolean;
  isPremium?: boolean;
  category?: string;
  premium?: boolean;
}

export const toolsList: ToolItem[] = [
  {
    id: 'qr-generator',
    name: { en: 'QR Generator', bn: 'QR জেনারেটর', hi: 'QR जनरेटर' },
    description: { en: 'Create QR codes', bn: 'QR কোড তৈরি', hi: 'QR कोड बनाएं' },
    icon: 'qrcode',
    iconType: 'material',
    gradient: ['#8B5CF6', '#A855F7'],
    route: '/qr-generator',
  },
  {
    id: 'qr-scanner',
    name: { en: 'QR Scanner', bn: 'QR স্ক্যানার', hi: 'QR स्कैनर' },
    description: { en: 'Scan QR codes', bn: 'QR কোড স্ক্যান', hi: 'QR कोड स्कैन' },
    icon: 'scan-outline',
    iconType: 'ionicon',
    gradient: ['#0891B2', '#22D3EE'],
    route: '/qr-scanner',
  },
  {
    id: 'fancy-font-maker',
    name: { en: 'Fancy Font Maker', bn: 'ফ্যান্সি ফন্ট মেকার', hi: 'फैंसी फ़ॉन्ट मेकर' },
    description: { en: 'Convert text to 30+ fancy fonts', bn: 'টেক্সটকে ৩০+ ফ্যান্সি ফন্টে রূপান্তর করুন', hi: 'टेक्स्ट को 30+ फैंसी फ़ॉन्ट में बदलें' },
    icon: 'text-outline',
    iconType: 'ionicon',
    gradient: ['#9333EA', '#C084FC'],
    route: '/fancy-font-maker',
    isNew: true,
    category: 'text',
    premium: false,
  },
  {
    id: 'text-repeater',
    name: { en: 'Text Repeater', bn: 'টেক্সট রিপিটার', hi: 'टेक्स्ट रिपीटर' },
    description: { en: 'Repeat text easily', bn: 'টেক্সট রিপিট করুন', hi: 'टेक्स्ट दोहराएं' },
    icon: 'repeat',
    iconType: 'ionicon',
    gradient: ['#F59E0B', '#FBBF24'],
    route: '/text-repeater',
  },
  {
    id: 'text-generator',
    name: { en: 'Stylish Text', bn: 'স্টাইলিশ টেক্সট', hi: 'स्टाइलिश टेक्स्ट' },
    description: { en: '500+ styles', bn: '৫০০+ স্টাইল', hi: '500+ स्टाइल' },
    icon: 'format-text-variant',
    iconType: 'material',
    gradient: ['#EC4899', '#F43F5E'],
    route: '/text-generator',
  },
  {
    id: 'bio-maker',
    name: { en: 'Bio Maker', bn: 'বায়ো মেকার', hi: 'बायो मेकर' },
    description: { en: 'Social media bios', bn: 'সোশ্যাল মিডিয়া বায়ো', hi: 'सोशल मीडिया बायो' },
    icon: 'person-circle-outline',
    iconType: 'ionicon',
    gradient: ['#10B981', '#34D399'],
    route: '/bio-maker',
  },
  {
    id: 'landing-bio',
    name: { en: 'Landing Page', bn: 'ল্যান্ডিং পেজ', hi: 'लैंडिंग पेज' },
    description: { en: 'Bio pages', bn: 'বায়ো পেজ', hi: 'बायो पेज' },
    icon: 'web',
    iconType: 'material',
    gradient: ['#6366F1', '#8B5CF6'],
    route: '/landing-bio',
    isNew: true,
  },
  {
    id: 'cv-maker',
    name: { en: 'CV / Resume', bn: 'সিভি / রিজিউম', hi: 'सीवी / रिज्यूमे' },
    description: { en: 'Professional CV', bn: 'পেশাদার সিভি', hi: 'पेशेवर सीवी' },
    icon: 'document-text-outline',
    iconType: 'ionicon',
    gradient: ['#0D9488', '#14B8A6'],
    route: '/cv-maker',
    isNew: true,
  },
];

export const toolCategories = [
  { id: 'all', name: { en: 'All', bn: 'সব', hi: 'सभी' } },
  { id: 'text', name: { en: 'Text', bn: 'টেক্সট', hi: 'टेक्स्ट' } },
  { id: 'image', name: { en: 'Image', bn: 'ইমেজ', hi: 'छवि' } },
  { id: 'document', name: { en: 'Document', bn: 'ডকুমেন্ট', hi: 'दस्तावेज़' } },
  // ... অন্যান্য ক্যাটাগরি
];