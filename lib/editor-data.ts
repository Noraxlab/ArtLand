export interface GradientBg {
  id: string;
  name: string;
  colors: string[];
  start?: { x: number; y: number };
  end?: { x: number; y: number };
}

export const gradientBackgrounds: GradientBg[] = [
  { id: 'g1', name: 'Sunset', colors: ['#FF512F', '#DD2476'] },
  { id: 'g2', name: 'Ocean', colors: ['#2193b0', '#6dd5ed'] },
  { id: 'g3', name: 'Forest', colors: ['#11998e', '#38ef7d'] },
  { id: 'g4', name: 'Night Sky', colors: ['#0F2027', '#203A43', '#2C5364'] },
  { id: 'g5', name: 'Rose', colors: ['#ee9ca7', '#ffdde1'] },
  { id: 'g6', name: 'Lavender', colors: ['#a18cd1', '#fbc2eb'] },
  { id: 'g7', name: 'Fire', colors: ['#f12711', '#f5af19'] },
  { id: 'g8', name: 'Mint', colors: ['#00b09b', '#96c93d'] },
  { id: 'g9', name: 'Royal', colors: ['#141e30', '#243b55'] },
  { id: 'g10', name: 'Dawn', colors: ['#ffecd2', '#fcb69f'] },
  { id: 'g11', name: 'Charcoal', colors: ['#232526', '#414345'] },
  { id: 'g12', name: 'Peach', colors: ['#ffd89b', '#19547b'] },
  { id: 'g13', name: 'Aurora', colors: ['#00d2ff', '#928DAB'] },
  { id: 'g14', name: 'Berry', colors: ['#8E2DE2', '#4A00E0'] },
  { id: 'g15', name: 'Coral', colors: ['#ff9966', '#ff5e62'] },
  { id: 'g16', name: 'Emerald', colors: ['#348F50', '#56B4D3'] },
  { id: 'g17', name: 'Midnight', colors: ['#0f0c29', '#302b63', '#24243e'] },
  { id: 'g18', name: 'Cherry', colors: ['#EB3349', '#F45C43'] },
  { id: 'g19', name: 'Sky', colors: ['#56CCF2', '#2F80ED'] },
  { id: 'g20', name: 'Gold', colors: ['#F7971E', '#FFD200'] },
];

export const solidBackgrounds = [
  { id: 's1', name: 'Black', color: '#000000' },
  { id: 's2', name: 'White', color: '#FFFFFF' },
  { id: 's3', name: 'Navy', color: '#1B2838' },
  { id: 's4', name: 'Burgundy', color: '#800020' },
  { id: 's5', name: 'Teal', color: '#008080' },
  { id: 's6', name: 'Olive', color: '#556B2F' },
  { id: 's7', name: 'Slate', color: '#2F4F4F' },
  { id: 's8', name: 'Plum', color: '#4B0082' },
  { id: 's9', name: 'Rust', color: '#B7410E' },
  { id: 's10', name: 'Steel', color: '#4682B4' },
  { id: 's11', name: 'Cream', color: '#FFFDD0' },
  { id: 's12', name: 'Sage', color: '#8FBC8F' },
];

export const textColors = [
  '#FFFFFF', '#000000', '#F44336', '#E91E63', '#9C27B0',
  '#673AB7', '#3F51B5', '#2196F3', '#03A9F4', '#00BCD4',
  '#009688', '#4CAF50', '#8BC34A', '#CDDC39', '#FFEB3B',
  '#FFC107', '#FF9800', '#FF5722', '#795548', '#607D8B',
  '#FFD700', '#FF69B4', '#00FFFF', '#7FFFD4', '#F0E68C',
];

export interface EditorFont {
  id: string;
  name: string;
  family: string;
  premium: boolean;
  language: 'all' | 'bn' | 'hi';
}

export const editorFonts: EditorFont[] = [
  { id: 'inter-regular', name: 'Inter', family: 'Inter_400Regular', premium: false, language: 'all' },
  { id: 'inter-bold', name: 'Inter Bold', family: 'Inter_700Bold', premium: false, language: 'all' },
  { id: 'poppins-regular', name: 'Poppins', family: 'Poppins_400Regular', premium: false, language: 'all' },
  { id: 'poppins-bold', name: 'Poppins Bold', family: 'Poppins_700Bold', premium: false, language: 'all' },
  { id: 'poppins-light', name: 'Poppins Light', family: 'Poppins_300Light', premium: false, language: 'all' },
  { id: 'playfair-regular', name: 'Playfair', family: 'PlayfairDisplay_400Regular', premium: false, language: 'all' },
  { id: 'playfair-bold', name: 'Playfair Bold', family: 'PlayfairDisplay_700Bold', premium: true, language: 'all' },
  { id: 'dancing', name: 'Dancing Script', family: 'DancingScript_400Regular', premium: true, language: 'all' },
  { id: 'dancing-bold', name: 'Dancing Bold', family: 'DancingScript_700Bold', premium: true, language: 'all' },
  { id: 'oswald-regular', name: 'Oswald', family: 'Oswald_400Regular', premium: false, language: 'all' },
  { id: 'oswald-bold', name: 'Oswald Bold', family: 'Oswald_700Bold', premium: true, language: 'all' },
  { id: 'noto-bn-regular', name: 'Noto Bangla', family: 'NotoSansBengali_400Regular', premium: false, language: 'bn' },
  { id: 'noto-bn-medium', name: 'Noto Bangla Medium', family: 'NotoSansBengali_500Medium', premium: false, language: 'bn' },
  { id: 'noto-bn-semibold', name: 'Noto Bangla SemiBold', family: 'NotoSansBengali_600SemiBold', premium: false, language: 'bn' },
  { id: 'noto-bn-bold', name: 'Noto Bangla Bold', family: 'NotoSansBengali_700Bold', premium: true, language: 'bn' },
  { id: 'noto-hi-regular', name: 'Noto Hindi', family: 'NotoSansDevanagari_400Regular', premium: false, language: 'hi' },
  { id: 'noto-hi-medium', name: 'Noto Hindi Medium', family: 'NotoSansDevanagari_500Medium', premium: false, language: 'hi' },
  { id: 'noto-hi-semibold', name: 'Noto Hindi SemiBold', family: 'NotoSansDevanagari_600SemiBold', premium: false, language: 'hi' },
  { id: 'noto-hi-bold', name: 'Noto Hindi Bold', family: 'NotoSansDevanagari_700Bold', premium: true, language: 'hi' },
];

export const magicCombinations = [
  { gradientId: 'g1', fontId: 'dancing', textColor: '#FFFFFF', fontSize: 28 },
  { gradientId: 'g2', fontId: 'playfair-regular', textColor: '#FFFFFF', fontSize: 26 },
  { gradientId: 'g4', fontId: 'inter-bold', textColor: '#FFD700', fontSize: 24 },
  { gradientId: 'g6', fontId: 'poppins-bold', textColor: '#4A0080', fontSize: 26 },
  { gradientId: 'g14', fontId: 'oswald-regular', textColor: '#FFFFFF', fontSize: 28 },
  { gradientId: 'g17', fontId: 'playfair-bold', textColor: '#FFD700', fontSize: 26 },
  { gradientId: 'g5', fontId: 'dancing-bold', textColor: '#800020', fontSize: 28 },
  { gradientId: 'g19', fontId: 'poppins-light', textColor: '#FFFFFF', fontSize: 24 },
  { gradientId: 'g11', fontId: 'oswald-bold', textColor: '#FFC107', fontSize: 30 },
  { gradientId: 'g20', fontId: 'inter-regular', textColor: '#1B2838', fontSize: 22 },
  { gradientId: 'g9', fontId: 'playfair-regular', textColor: '#E0E0E0', fontSize: 24 },
  { gradientId: 'g15', fontId: 'poppins-regular', textColor: '#FFFFFF', fontSize: 26 },
];
