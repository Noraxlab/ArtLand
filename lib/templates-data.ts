export interface MagicTemplate {
  id: string;
  name: string;
  style: string;
  gradientId: string;
  fontId: string;
  textColor: string;
  fontSize: number;
  textAlign: 'left' | 'center' | 'right';
  letterSpacing: number;
  lineHeight: number;
  textShadow: boolean;
  shadowColor: string;
  shadowRadius: number;
  outline: boolean;
  outlineColor: string;
  outlineWidth: number;
  glow: boolean;
  glowColor: string;
  opacity: number;
  premium: boolean;
}

export const templateStyles = [
  'Minimal', 'Bold', 'Romantic', 'Dark', 'Neon',
  'Vintage', 'Islamic', 'Corporate', 'Social Story', 'WhatsApp Status',
  'Elegant', 'Grunge', 'Pastel', 'Retro', 'Modern',
];

export const magicTemplates: MagicTemplate[] = [
  { id: 't1', name: 'Clean Minimal', style: 'Minimal', gradientId: 'g2', fontId: 'inter-regular', textColor: '#FFFFFF', fontSize: 22, textAlign: 'center', letterSpacing: 0.5, lineHeight: 1.6, textShadow: false, shadowColor: '#000', shadowRadius: 0, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },
  { id: 't2', name: 'Soft White', style: 'Minimal', gradientId: 'g5', fontId: 'poppins-light', textColor: '#1A1D23', fontSize: 20, textAlign: 'center', letterSpacing: 0.3, lineHeight: 1.7, textShadow: false, shadowColor: '#000', shadowRadius: 0, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },
  { id: 't3', name: 'Arctic Frost', style: 'Minimal', gradientId: 'g13', fontId: 'inter-bold', textColor: '#FFFFFF', fontSize: 24, textAlign: 'left', letterSpacing: 1, lineHeight: 1.5, textShadow: true, shadowColor: 'rgba(0,0,0,0.3)', shadowRadius: 4, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },
  { id: 't4', name: 'Paper Thin', style: 'Minimal', gradientId: 'g10', fontId: 'playfair-regular', textColor: '#2C3E50', fontSize: 22, textAlign: 'center', letterSpacing: 0, lineHeight: 1.8, textShadow: false, shadowColor: '#000', shadowRadius: 0, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },

  { id: 't5', name: 'Impact Bold', style: 'Bold', gradientId: 'g1', fontId: 'oswald-bold', textColor: '#FFFFFF', fontSize: 32, textAlign: 'center', letterSpacing: 2, lineHeight: 1.3, textShadow: true, shadowColor: 'rgba(0,0,0,0.8)', shadowRadius: 8, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },
  { id: 't6', name: 'Fire Strike', style: 'Bold', gradientId: 'g7', fontId: 'poppins-bold', textColor: '#FFFFFF', fontSize: 30, textAlign: 'center', letterSpacing: 3, lineHeight: 1.2, textShadow: true, shadowColor: '#FF0000', shadowRadius: 10, outline: false, outlineColor: '#000', outlineWidth: 0, glow: true, glowColor: '#FF4500', opacity: 1, premium: false },
  { id: 't7', name: 'Thunder', style: 'Bold', gradientId: 'g11', fontId: 'oswald-regular', textColor: '#FFD700', fontSize: 34, textAlign: 'center', letterSpacing: 4, lineHeight: 1.2, textShadow: true, shadowColor: '#000', shadowRadius: 6, outline: true, outlineColor: '#B8860B', outlineWidth: 1, glow: false, glowColor: '#fff', opacity: 1, premium: true },

  { id: 't8', name: 'Love Letter', style: 'Romantic', gradientId: 'g5', fontId: 'dancing', textColor: '#800020', fontSize: 28, textAlign: 'center', letterSpacing: 0.5, lineHeight: 1.6, textShadow: true, shadowColor: 'rgba(255,182,193,0.5)', shadowRadius: 6, outline: false, outlineColor: '#000', outlineWidth: 0, glow: true, glowColor: '#FFB6C1', opacity: 1, premium: false },
  { id: 't9', name: 'Rose Garden', style: 'Romantic', gradientId: 'g6', fontId: 'dancing-bold', textColor: '#4A0082', fontSize: 26, textAlign: 'center', letterSpacing: 0, lineHeight: 1.7, textShadow: false, shadowColor: '#000', shadowRadius: 0, outline: false, outlineColor: '#000', outlineWidth: 0, glow: true, glowColor: '#E6E6FA', opacity: 1, premium: true },
  { id: 't10', name: 'Valentine', style: 'Romantic', gradientId: 'g18', fontId: 'playfair-bold', textColor: '#FFFFFF', fontSize: 24, textAlign: 'center', letterSpacing: 1, lineHeight: 1.5, textShadow: true, shadowColor: 'rgba(0,0,0,0.4)', shadowRadius: 4, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },

  { id: 't11', name: 'Midnight Black', style: 'Dark', gradientId: 'g4', fontId: 'inter-bold', textColor: '#E0E0E0', fontSize: 24, textAlign: 'center', letterSpacing: 1, lineHeight: 1.5, textShadow: true, shadowColor: '#000', shadowRadius: 8, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },
  { id: 't12', name: 'Shadow King', style: 'Dark', gradientId: 'g9', fontId: 'playfair-regular', textColor: '#C0C0C0', fontSize: 22, textAlign: 'center', letterSpacing: 2, lineHeight: 1.6, textShadow: true, shadowColor: 'rgba(0,0,0,0.9)', shadowRadius: 12, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },
  { id: 't13', name: 'Dark Elegance', style: 'Dark', gradientId: 'g17', fontId: 'poppins-regular', textColor: '#FFD700', fontSize: 24, textAlign: 'center', letterSpacing: 0.5, lineHeight: 1.6, textShadow: true, shadowColor: 'rgba(255,215,0,0.3)', shadowRadius: 8, outline: false, outlineColor: '#000', outlineWidth: 0, glow: true, glowColor: '#FFD700', opacity: 1, premium: true },

  { id: 't14', name: 'Neon Glow', style: 'Neon', gradientId: 'g4', fontId: 'oswald-bold', textColor: '#00FF41', fontSize: 28, textAlign: 'center', letterSpacing: 3, lineHeight: 1.3, textShadow: true, shadowColor: '#00FF41', shadowRadius: 15, outline: false, outlineColor: '#000', outlineWidth: 0, glow: true, glowColor: '#00FF41', opacity: 1, premium: false },
  { id: 't15', name: 'Cyberpunk', style: 'Neon', gradientId: 'g17', fontId: 'inter-bold', textColor: '#FF00FF', fontSize: 26, textAlign: 'center', letterSpacing: 4, lineHeight: 1.3, textShadow: true, shadowColor: '#FF00FF', shadowRadius: 12, outline: true, outlineColor: '#00FFFF', outlineWidth: 1, glow: true, glowColor: '#FF00FF', opacity: 1, premium: true },
  { id: 't16', name: 'Electric Blue', style: 'Neon', gradientId: 'g9', fontId: 'poppins-bold', textColor: '#00BFFF', fontSize: 28, textAlign: 'center', letterSpacing: 2, lineHeight: 1.4, textShadow: true, shadowColor: '#00BFFF', shadowRadius: 14, outline: false, outlineColor: '#000', outlineWidth: 0, glow: true, glowColor: '#00BFFF', opacity: 1, premium: false },
  { id: 't17', name: 'Pink Neon', style: 'Neon', gradientId: 'g11', fontId: 'oswald-regular', textColor: '#FF69B4', fontSize: 30, textAlign: 'center', letterSpacing: 3, lineHeight: 1.2, textShadow: true, shadowColor: '#FF69B4', shadowRadius: 16, outline: false, outlineColor: '#000', outlineWidth: 0, glow: true, glowColor: '#FF69B4', opacity: 1, premium: false },

  { id: 't18', name: 'Classic Vintage', style: 'Vintage', gradientId: 'g10', fontId: 'playfair-regular', textColor: '#5D4037', fontSize: 22, textAlign: 'center', letterSpacing: 1.5, lineHeight: 1.7, textShadow: false, shadowColor: '#000', shadowRadius: 0, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 0.9, premium: false },
  { id: 't19', name: 'Old Paper', style: 'Vintage', gradientId: 'g12', fontId: 'playfair-bold', textColor: '#FFFFFF', fontSize: 24, textAlign: 'center', letterSpacing: 1, lineHeight: 1.6, textShadow: true, shadowColor: 'rgba(0,0,0,0.5)', shadowRadius: 4, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: true },
  { id: 't20', name: 'Sepia Tone', style: 'Vintage', gradientId: 'g20', fontId: 'dancing', textColor: '#3E2723', fontSize: 26, textAlign: 'center', letterSpacing: 0, lineHeight: 1.6, textShadow: false, shadowColor: '#000', shadowRadius: 0, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },

  { id: 't21', name: 'Islamic Green', style: 'Islamic', gradientId: 'g3', fontId: 'poppins-regular', textColor: '#FFFFFF', fontSize: 22, textAlign: 'center', letterSpacing: 0.5, lineHeight: 1.8, textShadow: true, shadowColor: 'rgba(0,0,0,0.4)', shadowRadius: 4, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },
  { id: 't22', name: 'Emerald Faith', style: 'Islamic', gradientId: 'g8', fontId: 'inter-regular', textColor: '#FFFFFF', fontSize: 20, textAlign: 'center', letterSpacing: 0.3, lineHeight: 1.8, textShadow: true, shadowColor: 'rgba(0,100,0,0.5)', shadowRadius: 6, outline: false, outlineColor: '#000', outlineWidth: 0, glow: true, glowColor: '#90EE90', opacity: 1, premium: false },
  { id: 't23', name: 'Golden Islamic', style: 'Islamic', gradientId: 'g4', fontId: 'playfair-regular', textColor: '#FFD700', fontSize: 24, textAlign: 'center', letterSpacing: 1, lineHeight: 1.6, textShadow: true, shadowColor: 'rgba(255,215,0,0.3)', shadowRadius: 8, outline: false, outlineColor: '#000', outlineWidth: 0, glow: true, glowColor: '#FFD700', opacity: 1, premium: true },

  { id: 't24', name: 'Business Pro', style: 'Corporate', gradientId: 'g19', fontId: 'inter-bold', textColor: '#FFFFFF', fontSize: 22, textAlign: 'left', letterSpacing: 0.5, lineHeight: 1.6, textShadow: false, shadowColor: '#000', shadowRadius: 0, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },
  { id: 't25', name: 'Executive', style: 'Corporate', gradientId: 'g9', fontId: 'oswald-regular', textColor: '#E0E0E0', fontSize: 24, textAlign: 'left', letterSpacing: 2, lineHeight: 1.4, textShadow: false, shadowColor: '#000', shadowRadius: 0, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },
  { id: 't26', name: 'Corporate Blue', style: 'Corporate', gradientId: 'g16', fontId: 'poppins-regular', textColor: '#FFFFFF', fontSize: 22, textAlign: 'center', letterSpacing: 0.5, lineHeight: 1.6, textShadow: true, shadowColor: 'rgba(0,0,0,0.3)', shadowRadius: 3, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: true },

  { id: 't27', name: 'Story Gradient', style: 'Social Story', gradientId: 'g14', fontId: 'poppins-bold', textColor: '#FFFFFF', fontSize: 28, textAlign: 'center', letterSpacing: 0, lineHeight: 1.4, textShadow: true, shadowColor: 'rgba(0,0,0,0.6)', shadowRadius: 6, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },
  { id: 't28', name: 'Insta Vibes', style: 'Social Story', gradientId: 'g15', fontId: 'dancing-bold', textColor: '#FFFFFF', fontSize: 30, textAlign: 'center', letterSpacing: 0, lineHeight: 1.4, textShadow: true, shadowColor: 'rgba(0,0,0,0.5)', shadowRadius: 8, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },
  { id: 't29', name: 'Social Pop', style: 'Social Story', gradientId: 'g6', fontId: 'inter-bold', textColor: '#FFFFFF', fontSize: 26, textAlign: 'center', letterSpacing: 1, lineHeight: 1.5, textShadow: true, shadowColor: 'rgba(0,0,0,0.4)', shadowRadius: 4, outline: false, outlineColor: '#000', outlineWidth: 0, glow: true, glowColor: '#E0BBE4', opacity: 1, premium: true },

  { id: 't30', name: 'WhatsApp Green', style: 'WhatsApp Status', gradientId: 'g3', fontId: 'poppins-regular', textColor: '#FFFFFF', fontSize: 24, textAlign: 'center', letterSpacing: 0, lineHeight: 1.5, textShadow: true, shadowColor: 'rgba(0,0,0,0.4)', shadowRadius: 4, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },
  { id: 't31', name: 'Status Dark', style: 'WhatsApp Status', gradientId: 'g4', fontId: 'inter-regular', textColor: '#25D366', fontSize: 22, textAlign: 'center', letterSpacing: 0.5, lineHeight: 1.6, textShadow: true, shadowColor: 'rgba(37,211,102,0.3)', shadowRadius: 6, outline: false, outlineColor: '#000', outlineWidth: 0, glow: true, glowColor: '#25D366', opacity: 1, premium: false },
  { id: 't32', name: 'Chat Bubble', style: 'WhatsApp Status', gradientId: 'g8', fontId: 'poppins-bold', textColor: '#FFFFFF', fontSize: 26, textAlign: 'center', letterSpacing: 0, lineHeight: 1.4, textShadow: false, shadowColor: '#000', shadowRadius: 0, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },

  { id: 't33', name: 'Royal Elegance', style: 'Elegant', gradientId: 'g14', fontId: 'playfair-bold', textColor: '#FFD700', fontSize: 26, textAlign: 'center', letterSpacing: 2, lineHeight: 1.5, textShadow: true, shadowColor: 'rgba(255,215,0,0.4)', shadowRadius: 8, outline: false, outlineColor: '#000', outlineWidth: 0, glow: true, glowColor: '#FFD700', opacity: 1, premium: true },
  { id: 't34', name: 'Pearl White', style: 'Elegant', gradientId: 'g5', fontId: 'playfair-regular', textColor: '#1A1D23', fontSize: 22, textAlign: 'center', letterSpacing: 1, lineHeight: 1.7, textShadow: false, shadowColor: '#000', shadowRadius: 0, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },
  { id: 't35', name: 'Silk Touch', style: 'Elegant', gradientId: 'g6', fontId: 'dancing', textColor: '#4A0082', fontSize: 28, textAlign: 'center', letterSpacing: 0, lineHeight: 1.5, textShadow: true, shadowColor: 'rgba(74,0,130,0.3)', shadowRadius: 6, outline: false, outlineColor: '#000', outlineWidth: 0, glow: true, glowColor: '#D8BFD8', opacity: 1, premium: false },

  { id: 't36', name: 'Raw Edge', style: 'Grunge', gradientId: 'g11', fontId: 'oswald-bold', textColor: '#FFFFFF', fontSize: 30, textAlign: 'center', letterSpacing: 3, lineHeight: 1.2, textShadow: true, shadowColor: 'rgba(255,0,0,0.5)', shadowRadius: 10, outline: true, outlineColor: '#FF0000', outlineWidth: 1, glow: false, glowColor: '#fff', opacity: 0.95, premium: false },
  { id: 't37', name: 'Street Art', style: 'Grunge', gradientId: 'g9', fontId: 'oswald-regular', textColor: '#FF4500', fontSize: 32, textAlign: 'center', letterSpacing: 4, lineHeight: 1.1, textShadow: true, shadowColor: '#000', shadowRadius: 8, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: true },
  { id: 't38', name: 'Urban Decay', style: 'Grunge', gradientId: 'g4', fontId: 'inter-bold', textColor: '#C0C0C0', fontSize: 26, textAlign: 'left', letterSpacing: 2, lineHeight: 1.4, textShadow: true, shadowColor: 'rgba(0,0,0,0.8)', shadowRadius: 6, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 0.9, premium: false },

  { id: 't39', name: 'Cotton Candy', style: 'Pastel', gradientId: 'g6', fontId: 'poppins-light', textColor: '#5B2C6F', fontSize: 22, textAlign: 'center', letterSpacing: 0.5, lineHeight: 1.7, textShadow: false, shadowColor: '#000', shadowRadius: 0, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },
  { id: 't40', name: 'Peach Dream', style: 'Pastel', gradientId: 'g10', fontId: 'dancing', textColor: '#8B4513', fontSize: 26, textAlign: 'center', letterSpacing: 0, lineHeight: 1.6, textShadow: false, shadowColor: '#000', shadowRadius: 0, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },
  { id: 't41', name: 'Lavender Mist', style: 'Pastel', gradientId: 'g5', fontId: 'inter-regular', textColor: '#6A0DAD', fontSize: 20, textAlign: 'center', letterSpacing: 0.3, lineHeight: 1.8, textShadow: false, shadowColor: '#000', shadowRadius: 0, outline: false, outlineColor: '#000', outlineWidth: 0, glow: true, glowColor: '#E6E6FA', opacity: 1, premium: true },

  { id: 't42', name: 'Retro Wave', style: 'Retro', gradientId: 'g15', fontId: 'oswald-bold', textColor: '#FFD700', fontSize: 28, textAlign: 'center', letterSpacing: 3, lineHeight: 1.3, textShadow: true, shadowColor: 'rgba(255,0,102,0.6)', shadowRadius: 10, outline: false, outlineColor: '#000', outlineWidth: 0, glow: true, glowColor: '#FF0066', opacity: 1, premium: false },
  { id: 't43', name: 'Synthwave', style: 'Retro', gradientId: 'g14', fontId: 'inter-bold', textColor: '#00FFFF', fontSize: 26, textAlign: 'center', letterSpacing: 4, lineHeight: 1.3, textShadow: true, shadowColor: '#FF00FF', shadowRadius: 12, outline: false, outlineColor: '#000', outlineWidth: 0, glow: true, glowColor: '#00FFFF', opacity: 1, premium: true },
  { id: 't44', name: '80s Vibe', style: 'Retro', gradientId: 'g1', fontId: 'poppins-bold', textColor: '#FFFF00', fontSize: 30, textAlign: 'center', letterSpacing: 2, lineHeight: 1.2, textShadow: true, shadowColor: '#FF6600', shadowRadius: 8, outline: true, outlineColor: '#FF0000', outlineWidth: 1, glow: false, glowColor: '#fff', opacity: 1, premium: false },

  { id: 't45', name: 'Modern Clean', style: 'Modern', gradientId: 'g19', fontId: 'poppins-regular', textColor: '#FFFFFF', fontSize: 22, textAlign: 'center', letterSpacing: 0.5, lineHeight: 1.6, textShadow: false, shadowColor: '#000', shadowRadius: 0, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },
  { id: 't46', name: 'Glass Effect', style: 'Modern', gradientId: 'g13', fontId: 'inter-bold', textColor: '#FFFFFF', fontSize: 24, textAlign: 'center', letterSpacing: 1, lineHeight: 1.5, textShadow: true, shadowColor: 'rgba(255,255,255,0.3)', shadowRadius: 6, outline: false, outlineColor: '#000', outlineWidth: 0, glow: true, glowColor: 'rgba(255,255,255,0.5)', opacity: 0.95, premium: false },
  { id: 't47', name: 'Gradient Pop', style: 'Modern', gradientId: 'g16', fontId: 'poppins-bold', textColor: '#FFFFFF', fontSize: 28, textAlign: 'center', letterSpacing: 0, lineHeight: 1.4, textShadow: true, shadowColor: 'rgba(0,0,0,0.4)', shadowRadius: 4, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: true },

  { id: 't48', name: 'Sunrise Gold', style: 'Elegant', gradientId: 'g20', fontId: 'playfair-regular', textColor: '#1A1D23', fontSize: 24, textAlign: 'center', letterSpacing: 1, lineHeight: 1.5, textShadow: false, shadowColor: '#000', shadowRadius: 0, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },
  { id: 't49', name: 'Coral Sunset', style: 'Social Story', gradientId: 'g15', fontId: 'poppins-regular', textColor: '#FFFFFF', fontSize: 24, textAlign: 'center', letterSpacing: 0, lineHeight: 1.5, textShadow: true, shadowColor: 'rgba(0,0,0,0.5)', shadowRadius: 6, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },
  { id: 't50', name: 'Berry Blast', style: 'Bold', gradientId: 'g18', fontId: 'oswald-bold', textColor: '#FFFFFF', fontSize: 32, textAlign: 'center', letterSpacing: 3, lineHeight: 1.2, textShadow: true, shadowColor: 'rgba(0,0,0,0.7)', shadowRadius: 8, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },
  { id: 't51', name: 'Ocean Breeze', style: 'Minimal', gradientId: 'g2', fontId: 'poppins-light', textColor: '#FFFFFF', fontSize: 22, textAlign: 'center', letterSpacing: 0.5, lineHeight: 1.7, textShadow: true, shadowColor: 'rgba(0,0,0,0.3)', shadowRadius: 4, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 1, premium: false },
  { id: 't52', name: 'Cherry Blossom', style: 'Romantic', gradientId: 'g5', fontId: 'dancing-bold', textColor: '#C2185B', fontSize: 28, textAlign: 'center', letterSpacing: 0, lineHeight: 1.5, textShadow: true, shadowColor: 'rgba(194,24,91,0.3)', shadowRadius: 6, outline: false, outlineColor: '#000', outlineWidth: 0, glow: true, glowColor: '#FFB6C1', opacity: 1, premium: false },
  { id: 't53', name: 'Emerald Night', style: 'Dark', gradientId: 'g9', fontId: 'inter-bold', textColor: '#50C878', fontSize: 24, textAlign: 'center', letterSpacing: 1, lineHeight: 1.5, textShadow: true, shadowColor: '#50C878', shadowRadius: 10, outline: false, outlineColor: '#000', outlineWidth: 0, glow: true, glowColor: '#50C878', opacity: 1, premium: true },
  { id: 't54', name: 'Desert Sand', style: 'Vintage', gradientId: 'g20', fontId: 'playfair-bold', textColor: '#5D4037', fontSize: 24, textAlign: 'center', letterSpacing: 1, lineHeight: 1.6, textShadow: false, shadowColor: '#000', shadowRadius: 0, outline: false, outlineColor: '#000', outlineWidth: 0, glow: false, glowColor: '#fff', opacity: 0.9, premium: false },
  { id: 't55', name: 'Fluorescent', style: 'Neon', gradientId: 'g11', fontId: 'poppins-bold', textColor: '#39FF14', fontSize: 30, textAlign: 'center', letterSpacing: 2, lineHeight: 1.3, textShadow: true, shadowColor: '#39FF14', shadowRadius: 18, outline: false, outlineColor: '#000', outlineWidth: 0, glow: true, glowColor: '#39FF14', opacity: 1, premium: true },
];

export function getTemplatesByStyle(style: string): MagicTemplate[] {
  return magicTemplates.filter(t => t.style === style);
}

export function getFreeTemplates(): MagicTemplate[] {
  return magicTemplates.filter(t => !t.premium);
}

export function getPremiumTemplates(): MagicTemplate[] {
  return magicTemplates.filter(t => t.premium);
}
