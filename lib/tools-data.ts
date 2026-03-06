export interface TextStyle {
  id: string;
  name: string;
  category: string;
  transform: (text: string) => string;
}

export interface BioTemplate {
  id: string;
  name: string;
  category: string;
  template: string;
}

export interface LandingPageTemplate {
  id: string;
  name: string;
  category: string;
  style: string;
  preview: string;
}

export const textStyleCategories: string[] = [
  'fancy', 'bold', 'italic', 'script', 'bubble', 'square', 'circle',
  'fullwidth', 'monospace', 'strikethrough', 'underline', 'inverted',
  'mirrored', 'medieval', 'currency', 'dotted', 'decorated', 'hearts',
  'stars', 'arrows', 'emoji', 'mixed'
];

export const bioCategories: string[] = [
  'minimal', 'aesthetic', 'professional', 'gaming', 'romantic',
  'motivational', 'funny', 'social', 'music', 'art', 'tech',
  'fitness', 'travel', 'food'
];

export const landingPageCategories: string[] = [
  'modern', 'gradient', 'glass', 'dark', 'neon', 'minimal',
  'retro', 'elegant', 'creative', 'portfolio'
];

const lower = 'abcdefghijklmnopqrstuvwxyz';
const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const digits = '0123456789';

function mapChars(text: string, lowerMap: string[], upperMap: string[], digitMap?: string[]): string {
  return Array.from(text).map(c => {
    const li = lower.indexOf(c);
    if (li !== -1) return lowerMap[li] || c;
    const ui = upper.indexOf(c);
    if (ui !== -1) return upperMap[ui] || c;
    if (digitMap) {
      const di = digits.indexOf(c);
      if (di !== -1) return digitMap[di] || c;
    }
    return c;
  }).join('');
}

function makeMap(start: number, count: number): string[] {
  const arr: string[] = [];
  for (let i = 0; i < count; i++) arr.push(String.fromCodePoint(start + i));
  return arr;
}

const boldLower = makeMap(0x1D41A, 26);
const boldUpper = makeMap(0x1D400, 26);
const boldDigits = makeMap(0x1D7CE, 10);

const italicLower = makeMap(0x1D44E, 26);
italicLower[7] = '\u210E';
const italicUpper = makeMap(0x1D434, 26);

const boldItalicLower = makeMap(0x1D482, 26);
const boldItalicUpper = makeMap(0x1D468, 26);

const scriptLower = makeMap(0x1D4B6, 26);
scriptLower[4] = '\u212F';
scriptLower[6] = '\u210A';
scriptLower[14] = '\u2134';
const scriptUpper = makeMap(0x1D49C, 26);
scriptUpper[1] = '\u212C';
scriptUpper[4] = '\u2130';
scriptUpper[5] = '\u2131';
scriptUpper[7] = '\u210B';
scriptUpper[8] = '\u2110';
scriptUpper[11] = '\u2112';
scriptUpper[12] = '\u2133';
scriptUpper[17] = '\u211B';

const boldScriptLower = makeMap(0x1D4EA, 26);
const boldScriptUpper = makeMap(0x1D4D0, 26);

const frakturLower = makeMap(0x1D51E, 26);
const frakturUpper = makeMap(0x1D504, 26);
frakturUpper[2] = '\u212D';
frakturUpper[7] = '\u210C';
frakturUpper[8] = '\u2111';
frakturUpper[17] = '\u211C';
frakturUpper[25] = '\u2128';

const boldFrakturLower = makeMap(0x1D586, 26);
const boldFrakturUpper = makeMap(0x1D56C, 26);

const doubleStruckLower = makeMap(0x1D552, 26);
const doubleStruckUpper = makeMap(0x1D538, 26);
doubleStruckUpper[2] = '\u2102';
doubleStruckUpper[7] = '\u210D';
doubleStruckUpper[13] = '\u2115';
doubleStruckUpper[15] = '\u2119';
doubleStruckUpper[16] = '\u211A';
doubleStruckUpper[17] = '\u211D';
doubleStruckUpper[25] = '\u2124';
const doubleStruckDigits = makeMap(0x1D7D8, 10);

const sansLower = makeMap(0x1D5BA, 26);
const sansUpper = makeMap(0x1D5A0, 26);
const sansDigits = makeMap(0x1D7E2, 10);

const sansBoldLower = makeMap(0x1D5EE, 26);
const sansBoldUpper = makeMap(0x1D5D4, 26);
const sansBoldDigits = makeMap(0x1D7EC, 10);

const sansItalicLower = makeMap(0x1D622, 26);
const sansItalicUpper = makeMap(0x1D608, 26);

const sansBoldItalicLower = makeMap(0x1D656, 26);
const sansBoldItalicUpper = makeMap(0x1D63C, 26);

const monoLower = makeMap(0x1D68A, 26);
const monoUpper = makeMap(0x1D670, 26);
const monoDigits = makeMap(0x1D7F6, 10);

const fullwidthLower = makeMap(0xFF41, 26);
const fullwidthUpper = makeMap(0xFF21, 26);
const fullwidthDigits = makeMap(0xFF10, 10);

const circledLower = makeMap(0x24D0, 26);
const circledUpper = makeMap(0x24B6, 26);
const circledDigits = ['\u24EA', '\u2460', '\u2461', '\u2462', '\u2463', '\u2464', '\u2465', '\u2466', '\u2467', '\u2468'];

const negCircledUpper = makeMap(0x1F150, 26);

const squaredUpper = makeMap(0x1F130, 26);

const negSquaredUpper = makeMap(0x1F170, 26);

const parenthesizedLower = makeMap(0x249C, 26);

const regionalUpper = makeMap(0x1F1E6, 26);

const smallCapsMap: string[] = 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ'.split('').map((c, i) => i === 22 ? 'ᴡ' : c);
const smallCapsMapFixed = Array.from('ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ');

const upsideDownLower = Array.from('ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz');
const upsideDownUpper = Array.from('∀ᗺƆᗡƎℲ⅁HIſꓘ˥WNOԀQᴚS⊥∩ΛMX⅄Z');

const superscriptMap: Record<string, string> = {
  'a': '\u1D43', 'b': '\u1D47', 'c': '\u1D9C', 'd': '\u1D48', 'e': '\u1D49',
  'f': '\u1DA0', 'g': '\u1D4D', 'h': '\u02B0', 'i': '\u2071', 'j': '\u02B2',
  'k': '\u1D4F', 'l': '\u02E1', 'm': '\u1D50', 'n': '\u207F', 'o': '\u1D52',
  'p': '\u1D56', 'r': '\u02B3', 's': '\u02E2', 't': '\u1D57', 'u': '\u1D58',
  'v': '\u1D5B', 'w': '\u02B7', 'x': '\u02E3', 'y': '\u02B8', 'z': '\u1DBB',
  '0': '\u2070', '1': '\u00B9', '2': '\u00B2', '3': '\u00B3', '4': '\u2074',
  '5': '\u2075', '6': '\u2076', '7': '\u2077', '8': '\u2078', '9': '\u2079',
};

const subscriptMap: Record<string, string> = {
  'a': '\u2090', 'e': '\u2091', 'h': '\u2095', 'i': '\u1D62', 'j': '\u2C7C',
  'k': '\u2096', 'l': '\u2097', 'm': '\u2098', 'n': '\u2099', 'o': '\u2092',
  'p': '\u209A', 'r': '\u1D63', 's': '\u209B', 't': '\u209C', 'u': '\u1D64',
  'v': '\u1D65', 'x': '\u2093',
  '0': '\u2080', '1': '\u2081', '2': '\u2082', '3': '\u2083', '4': '\u2084',
  '5': '\u2085', '6': '\u2086', '7': '\u2087', '8': '\u2088', '9': '\u2089',
};

function addStrikethrough(text: string): string {
  return Array.from(text).map(c => c + '\u0336').join('');
}

function addUnderline(text: string): string {
  return Array.from(text).map(c => c + '\u0332').join('');
}

function addDoubleUnderline(text: string): string {
  return Array.from(text).map(c => c + '\u0333').join('');
}

function addOverline(text: string): string {
  return Array.from(text).map(c => c + '\u0305').join('');
}

function addDotBelow(text: string): string {
  return Array.from(text).map(c => c + '\u0323').join('');
}

function addDotAbove(text: string): string {
  return Array.from(text).map(c => c + '\u0307').join('');
}

function addCrossAbove(text: string): string {
  return Array.from(text).map(c => c + '\u033D').join('');
}

function addTilde(text: string): string {
  return Array.from(text).map(c => c + '\u0303').join('');
}

function addSlash(text: string): string {
  return Array.from(text).map(c => c + '\u0338').join('');
}

function addDoubleStrike(text: string): string {
  return Array.from(text).map(c => c + '\u0336' + '\u0335').join('');
}

function superscript(text: string): string {
  return Array.from(text.toLowerCase()).map(c => superscriptMap[c] || c).join('');
}

function subscriptText(text: string): string {
  return Array.from(text.toLowerCase()).map(c => subscriptMap[c] || c).join('');
}

function flipText(text: string): string {
  return Array.from(text).reverse().map(c => {
    const li = lower.indexOf(c);
    if (li !== -1) return upsideDownLower[li];
    const ui = upper.indexOf(c);
    if (ui !== -1) return upsideDownUpper[ui];
    if (c === '?') return '\u00BF';
    if (c === '!') return '\u00A1';
    if (c === '.') return '\u02D9';
    if (c === ',') return '\u2018';
    if (c === "'") return ',';
    return c;
  }).join('');
}

function smallCaps(text: string): string {
  return Array.from(text).map(c => {
    const li = lower.indexOf(c);
    if (li !== -1) return smallCapsMapFixed[li];
    return c;
  }).join('');
}

function wrap(pre: string, post: string): (text: string) => string {
  return (text: string) => pre + text + post;
}

function wrapEach(pre: string, post: string): (text: string) => string {
  return (text: string) => text.split(' ').map(w => pre + w + post).join(' ');
}

function spaced(text: string): string {
  return Array.from(text).join(' ');
}

function wrapWithTransform(pre: string, post: string, transformFn: (t: string) => string): (text: string) => string {
  return (text: string) => pre + transformFn(text) + post;
}

const fontMappings: { id: string; name: string; category: string; lowerMap: string[]; upperMap: string[]; digitMap?: string[] }[] = [
  { id: 'bold', name: 'Bold', category: 'bold', lowerMap: boldLower, upperMap: boldUpper, digitMap: boldDigits },
  { id: 'italic', name: 'Italic', category: 'italic', lowerMap: italicLower, upperMap: italicUpper },
  { id: 'bold-italic', name: 'Bold Italic', category: 'bold', lowerMap: boldItalicLower, upperMap: boldItalicUpper },
  { id: 'script', name: 'Script', category: 'script', lowerMap: scriptLower, upperMap: scriptUpper },
  { id: 'bold-script', name: 'Bold Script', category: 'script', lowerMap: boldScriptLower, upperMap: boldScriptUpper },
  { id: 'fraktur', name: 'Fraktur', category: 'medieval', lowerMap: frakturLower, upperMap: frakturUpper },
  { id: 'bold-fraktur', name: 'Bold Fraktur', category: 'medieval', lowerMap: boldFrakturLower, upperMap: boldFrakturUpper },
  { id: 'double-struck', name: 'Double Struck', category: 'fancy', lowerMap: doubleStruckLower, upperMap: doubleStruckUpper, digitMap: doubleStruckDigits },
  { id: 'sans', name: 'Sans Serif', category: 'fancy', lowerMap: sansLower, upperMap: sansUpper, digitMap: sansDigits },
  { id: 'sans-bold', name: 'Sans Bold', category: 'bold', lowerMap: sansBoldLower, upperMap: sansBoldUpper, digitMap: sansBoldDigits },
  { id: 'sans-italic', name: 'Sans Italic', category: 'italic', lowerMap: sansItalicLower, upperMap: sansItalicUpper },
  { id: 'sans-bold-italic', name: 'Sans Bold Italic', category: 'bold', lowerMap: sansBoldItalicLower, upperMap: sansBoldItalicUpper },
  { id: 'monospace', name: 'Monospace', category: 'monospace', lowerMap: monoLower, upperMap: monoUpper, digitMap: monoDigits },
  { id: 'fullwidth', name: 'Fullwidth', category: 'fullwidth', lowerMap: fullwidthLower, upperMap: fullwidthUpper, digitMap: fullwidthDigits },
  { id: 'circled', name: 'Circled', category: 'circle', lowerMap: circledLower, upperMap: circledUpper, digitMap: circledDigits },
  { id: 'neg-circled', name: 'Negative Circled', category: 'circle', lowerMap: circledLower, upperMap: negCircledUpper },
  { id: 'squared', name: 'Squared', category: 'square', lowerMap: upper.split('').map((_, i) => squaredUpper[i]), upperMap: squaredUpper },
  { id: 'neg-squared', name: 'Negative Squared', category: 'square', lowerMap: upper.split('').map((_, i) => negSquaredUpper[i]), upperMap: negSquaredUpper },
  { id: 'parenthesized', name: 'Parenthesized', category: 'circle', lowerMap: parenthesizedLower, upperMap: parenthesizedLower },
  { id: 'regional', name: 'Regional Indicator', category: 'emoji', lowerMap: regionalUpper, upperMap: regionalUpper },
];

const bubbleLower = makeMap(0x24D0, 26);
const bubbleUpper = makeMap(0x24B6, 26);
const blackBubbleLower = bubbleLower;
const blackBubbleUpper = negCircledUpper;

const fontStyles: TextStyle[] = fontMappings.map(fm => ({
  id: `font-${fm.id}`,
  name: fm.name,
  category: fm.category,
  transform: (text: string) => mapChars(text, fm.lowerMap, fm.upperMap, fm.digitMap),
}));

const additionalFontStyles: TextStyle[] = [
  { id: 'font-small-caps', name: 'Small Caps', category: 'fancy', transform: smallCaps },
  { id: 'font-upside-down', name: 'Upside Down', category: 'inverted', transform: flipText },
  { id: 'font-superscript', name: 'Superscript', category: 'fancy', transform: superscript },
  { id: 'font-subscript', name: 'Subscript', category: 'fancy', transform: subscriptText },
  { id: 'font-spaced', name: 'Wide Spaced', category: 'fancy', transform: spaced },
  { id: 'font-strikethrough', name: 'Strikethrough', category: 'strikethrough', transform: addStrikethrough },
  { id: 'font-underline', name: 'Underline', category: 'underline', transform: addUnderline },
  { id: 'font-double-underline', name: 'Double Underline', category: 'underline', transform: addDoubleUnderline },
  { id: 'font-overline', name: 'Overline', category: 'strikethrough', transform: addOverline },
  { id: 'font-dot-below', name: 'Dot Below', category: 'dotted', transform: addDotBelow },
  { id: 'font-dot-above', name: 'Dot Above', category: 'dotted', transform: addDotAbove },
  { id: 'font-cross-above', name: 'Cross Above', category: 'decorated', transform: addCrossAbove },
  { id: 'font-tilde', name: 'Tilde', category: 'decorated', transform: addTilde },
  { id: 'font-slash', name: 'Slash Through', category: 'strikethrough', transform: addSlash },
  { id: 'font-double-strike', name: 'Double Strike', category: 'strikethrough', transform: addDoubleStrike },
  { id: 'font-bold-strike', name: 'Bold Strikethrough', category: 'bold', transform: (t) => addStrikethrough(mapChars(t, boldLower, boldUpper, boldDigits)) },
  { id: 'font-italic-underline', name: 'Italic Underline', category: 'italic', transform: (t) => addUnderline(mapChars(t, italicLower, italicUpper)) },
  { id: 'font-bold-underline', name: 'Bold Underline', category: 'bold', transform: (t) => addUnderline(mapChars(t, boldLower, boldUpper, boldDigits)) },
  { id: 'font-script-strike', name: 'Script Strikethrough', category: 'script', transform: (t) => addStrikethrough(mapChars(t, scriptLower, scriptUpper)) },
  { id: 'font-fraktur-dotted', name: 'Fraktur Dotted', category: 'medieval', transform: (t) => addDotBelow(mapChars(t, frakturLower, frakturUpper)) },
  { id: 'font-mono-strike', name: 'Mono Strikethrough', category: 'monospace', transform: (t) => addStrikethrough(mapChars(t, monoLower, monoUpper, monoDigits)) },
  { id: 'font-sans-underline', name: 'Sans Underline', category: 'fancy', transform: (t) => addUnderline(mapChars(t, sansLower, sansUpper, sansDigits)) },
  { id: 'font-double-struck-strike', name: 'Double Struck Strike', category: 'fancy', transform: (t) => addStrikethrough(mapChars(t, doubleStruckLower, doubleStruckUpper, doubleStruckDigits)) },
  { id: 'font-bold-tilde', name: 'Bold Tilde', category: 'bold', transform: (t) => addTilde(mapChars(t, boldLower, boldUpper, boldDigits)) },
  { id: 'font-italic-dot', name: 'Italic Dotted', category: 'italic', transform: (t) => addDotAbove(mapChars(t, italicLower, italicUpper)) },
  { id: 'font-sans-bold-strike', name: 'Sans Bold Strike', category: 'bold', transform: (t) => addStrikethrough(mapChars(t, sansBoldLower, sansBoldUpper, sansBoldDigits)) },
  { id: 'font-bold-overline', name: 'Bold Overline', category: 'bold', transform: (t) => addOverline(mapChars(t, boldLower, boldUpper, boldDigits)) },
  { id: 'font-fullwidth-strike', name: 'Fullwidth Strike', category: 'fullwidth', transform: (t) => addStrikethrough(mapChars(t, fullwidthLower, fullwidthUpper, fullwidthDigits)) },
  { id: 'font-small-caps-underline', name: 'Small Caps Underline', category: 'fancy', transform: (t) => addUnderline(smallCaps(t)) },
  { id: 'font-small-caps-strike', name: 'Small Caps Strike', category: 'fancy', transform: (t) => addStrikethrough(smallCaps(t)) },
];

const decorators: { id: string; name: string; category: string; pre: string; post: string }[] = [
  { id: 'dec-heart1', name: 'Hearts', category: 'hearts', pre: '♡ ', post: ' ♡' },
  { id: 'dec-heart2', name: 'Double Hearts', category: 'hearts', pre: '♡♥ ', post: ' ♥♡' },
  { id: 'dec-heart3', name: 'Heart Arrow', category: 'hearts', pre: '♡→ ', post: ' ←♡' },
  { id: 'dec-heart4', name: 'Heart Sparkle', category: 'hearts', pre: '❤✨ ', post: ' ✨❤' },
  { id: 'dec-heart5', name: 'Growing Heart', category: 'hearts', pre: '💕 ', post: ' 💕' },
  { id: 'dec-heart6', name: 'Heart Wings', category: 'hearts', pre: '♡‿♡ ', post: ' ♡‿♡' },
  { id: 'dec-heart7', name: 'Love Border', category: 'hearts', pre: '•♥•.¸¸.•´ ', post: ' `•.¸¸.•♥•' },
  { id: 'dec-heart8', name: 'Heart Chain', category: 'hearts', pre: '♡-♡-♡ ', post: ' ♡-♡-♡' },
  { id: 'dec-heart9', name: 'Cupid Heart', category: 'hearts', pre: '❥ ', post: ' ❥' },
  { id: 'dec-heart10', name: 'Heart Eyes', category: 'hearts', pre: '(♡‿♡) ', post: ' (♡‿♡)' },
  { id: 'dec-heart11', name: 'Heart Beat', category: 'hearts', pre: '♥‿♥ ', post: ' ♥‿♥' },
  { id: 'dec-heart12', name: 'Heart Crown', category: 'hearts', pre: '♛♡ ', post: ' ♡♛' },
  { id: 'dec-star1', name: 'Stars', category: 'stars', pre: '★ ', post: ' ★' },
  { id: 'dec-star2', name: 'Star Burst', category: 'stars', pre: '✦✧ ', post: ' ✧✦' },
  { id: 'dec-star3', name: 'Shooting Star', category: 'stars', pre: '☆彡 ', post: ' ☆彡' },
  { id: 'dec-star4', name: 'Sparkle Stars', category: 'stars', pre: '✨ ', post: ' ✨' },
  { id: 'dec-star5', name: 'Star Circle', category: 'stars', pre: '⊹₊ ', post: ' ₊⊹' },
  { id: 'dec-star6', name: 'Galaxy Stars', category: 'stars', pre: '⋆⁺₊⋆ ', post: ' ⋆₊⁺⋆' },
  { id: 'dec-star7', name: 'Night Stars', category: 'stars', pre: '☆.。.:* ', post: ' *:.。.☆' },
  { id: 'dec-star8', name: 'Star Chain', category: 'stars', pre: '★·.·´ ', post: ' `·.·★' },
  { id: 'dec-star9', name: 'Double Stars', category: 'stars', pre: '✩✩ ', post: ' ✩✩' },
  { id: 'dec-star10', name: 'Star Dust', category: 'stars', pre: '⊹ ⊹ ', post: ' ⊹ ⊹' },
  { id: 'dec-star11', name: 'Glitter', category: 'stars', pre: '✧･ﾟ: *✧ ', post: ' ✧* :ﾟ･✧' },
  { id: 'dec-star12', name: 'Star Wave', category: 'stars', pre: '⋆｡°✩ ', post: ' ✩°｡⋆' },
  { id: 'dec-arrow1', name: 'Arrows', category: 'arrows', pre: '➤ ', post: ' ➤' },
  { id: 'dec-arrow2', name: 'Arrow Line', category: 'arrows', pre: '→ ', post: ' ←' },
  { id: 'dec-arrow3', name: 'Double Arrow', category: 'arrows', pre: '» ', post: ' «' },
  { id: 'dec-arrow4', name: 'Fancy Arrow', category: 'arrows', pre: '➜ ', post: ' ➜' },
  { id: 'dec-arrow5', name: 'Curved Arrow', category: 'arrows', pre: '↬ ', post: ' ↫' },
  { id: 'dec-arrow6', name: 'Arrow Star', category: 'arrows', pre: '➣ ', post: ' ➣' },
  { id: 'dec-arrow7', name: 'Arrow Diamond', category: 'arrows', pre: '◆➤ ', post: ' ➤◆' },
  { id: 'dec-arrow8', name: 'Arrow Tail', category: 'arrows', pre: '⟹ ', post: ' ⟸' },
  { id: 'dec-arrow9', name: 'Arrow Point', category: 'arrows', pre: '▸ ', post: ' ◂' },
  { id: 'dec-arrow10', name: 'Triangle Arrow', category: 'arrows', pre: '▶ ', post: ' ◀' },
  { id: 'dec-bracket1', name: 'Lenticular', category: 'decorated', pre: '【', post: '】' },
  { id: 'dec-bracket2', name: 'Corner Bracket', category: 'decorated', pre: '「', post: '」' },
  { id: 'dec-bracket3', name: 'White Corner', category: 'decorated', pre: '『', post: '』' },
  { id: 'dec-bracket4', name: 'Math Bracket', category: 'decorated', pre: '⟦', post: '⟧' },
  { id: 'dec-bracket5', name: 'Angle Bracket', category: 'decorated', pre: '〈', post: '〉' },
  { id: 'dec-bracket6', name: 'Double Angle', category: 'decorated', pre: '《', post: '》' },
  { id: 'dec-bracket7', name: 'Tortoise Shell', category: 'decorated', pre: '〔', post: '〕' },
  { id: 'dec-bracket8', name: 'Heavy Bracket', category: 'decorated', pre: '❮', post: '❯' },
  { id: 'dec-bracket9', name: 'Cloud Bracket', category: 'decorated', pre: '❪', post: '❫' },
  { id: 'dec-bracket10', name: 'Curly Bracket', category: 'decorated', pre: '❴', post: '❵' },
  { id: 'dec-fancy1', name: 'Scroll', category: 'fancy', pre: '꧁༺ ', post: ' ༻꧂' },
  { id: 'dec-fancy2', name: 'Royal', category: 'fancy', pre: '꧁❤ ', post: ' ❤꧂' },
  { id: 'dec-fancy3', name: 'Dragon', category: 'fancy', pre: '꧁☬ ', post: ' ☬꧂' },
  { id: 'dec-fancy4', name: 'Crown', category: 'fancy', pre: '♛ ', post: ' ♛' },
  { id: 'dec-fancy5', name: 'Diamond', category: 'fancy', pre: '◈ ', post: ' ◈' },
  { id: 'dec-fancy6', name: 'Lotus', category: 'fancy', pre: '❁ ', post: ' ❁' },
  { id: 'dec-fancy7', name: 'Ornate', category: 'fancy', pre: '╔═══╗ ', post: ' ╚═══╝' },
  { id: 'dec-fancy8', name: 'Gothic', category: 'fancy', pre: '†•† ', post: ' †•†' },
  { id: 'dec-fancy9', name: 'Floral', category: 'fancy', pre: '✿ ', post: ' ✿' },
  { id: 'dec-fancy10', name: 'Vine', category: 'fancy', pre: '❀ ', post: ' ❀' },
  { id: 'dec-fancy11', name: 'Butterfly', category: 'fancy', pre: '⊱✿⊰ ', post: ' ⊱✿⊰' },
  { id: 'dec-fancy12', name: 'Celtic', category: 'fancy', pre: '᚛ ', post: ' ᚜' },
  { id: 'dec-fancy13', name: 'Sword', category: 'fancy', pre: '⚔ ', post: ' ⚔' },
  { id: 'dec-fancy14', name: 'Shield', category: 'fancy', pre: '🛡 ', post: ' 🛡' },
  { id: 'dec-fancy15', name: 'Fire', category: 'emoji', pre: '🔥 ', post: ' 🔥' },
  { id: 'dec-fancy16', name: 'Lightning', category: 'emoji', pre: '⚡ ', post: ' ⚡' },
  { id: 'dec-fancy17', name: 'Skull', category: 'emoji', pre: '☠ ', post: ' ☠' },
  { id: 'dec-fancy18', name: 'Music', category: 'emoji', pre: '♪♫ ', post: ' ♫♪' },
  { id: 'dec-fancy19', name: 'Sun', category: 'emoji', pre: '☀ ', post: ' ☀' },
  { id: 'dec-fancy20', name: 'Moon', category: 'emoji', pre: '☽ ', post: ' ☾' },
  { id: 'dec-fancy21', name: 'Peace', category: 'emoji', pre: '☮ ', post: ' ☮' },
  { id: 'dec-fancy22', name: 'Infinity', category: 'emoji', pre: '∞ ', post: ' ∞' },
  { id: 'dec-fancy23', name: 'Anchor', category: 'emoji', pre: '⚓ ', post: ' ⚓' },
  { id: 'dec-fancy24', name: 'Snowflake', category: 'emoji', pre: '❄ ', post: ' ❄' },
  { id: 'dec-fancy25', name: 'Thunder', category: 'emoji', pre: '☇ ', post: ' ☇' },
  { id: 'dec-cur1', name: 'Dollar', category: 'currency', pre: '$ ', post: ' $' },
  { id: 'dec-cur2', name: 'Euro', category: 'currency', pre: '€ ', post: ' €' },
  { id: 'dec-cur3', name: 'Pound', category: 'currency', pre: '£ ', post: ' £' },
  { id: 'dec-cur4', name: 'Yen', category: 'currency', pre: '¥ ', post: ' ¥' },
  { id: 'dec-cur5', name: 'Bitcoin', category: 'currency', pre: '₿ ', post: ' ₿' },
  { id: 'dec-cur6', name: 'Rupee', category: 'currency', pre: '₹ ', post: ' ₹' },
  { id: 'dec-cur7', name: 'Won', category: 'currency', pre: '₩ ', post: ' ₩' },
  { id: 'dec-cur8', name: 'Taka', category: 'currency', pre: '৳ ', post: ' ৳' },
  { id: 'dec-line1', name: 'Line Stars', category: 'decorated', pre: '━━━★ ', post: ' ★━━━' },
  { id: 'dec-line2', name: 'Line Hearts', category: 'decorated', pre: '━━♡━━ ', post: ' ━━♡━━' },
  { id: 'dec-line3', name: 'Line Diamond', category: 'decorated', pre: '━◆━ ', post: ' ━◆━' },
  { id: 'dec-line4', name: 'Dotted Line', category: 'dotted', pre: '•·.·´ ', post: ' `·.·•' },
  { id: 'dec-line5', name: 'Wave Line', category: 'decorated', pre: '≋≋≋ ', post: ' ≋≋≋' },
  { id: 'dec-line6', name: 'Zigzag', category: 'decorated', pre: '⌇⌇ ', post: ' ⌇⌇' },
  { id: 'dec-emoji1', name: 'Sparkle Emoji', category: 'emoji', pre: '✨🌟 ', post: ' 🌟✨' },
  { id: 'dec-emoji2', name: 'Flame Emoji', category: 'emoji', pre: '🔥💥 ', post: ' 💥🔥' },
  { id: 'dec-emoji3', name: 'Rose Emoji', category: 'emoji', pre: '🌹💋 ', post: ' 💋🌹' },
  { id: 'dec-emoji4', name: 'Crown Emoji', category: 'emoji', pre: '👑💎 ', post: ' 💎👑' },
  { id: 'dec-emoji5', name: 'Cool Emoji', category: 'emoji', pre: '😎🤙 ', post: ' 🤙😎' },
  { id: 'dec-emoji6', name: 'Ghost Emoji', category: 'emoji', pre: '👻💀 ', post: ' 💀👻' },
  { id: 'dec-emoji7', name: 'Galaxy Emoji', category: 'emoji', pre: '🌌🪐 ', post: ' 🪐🌌' },
  { id: 'dec-emoji8', name: 'Rainbow', category: 'emoji', pre: '🌈🦄 ', post: ' 🦄🌈' },
  { id: 'dec-emoji9', name: 'Rocket', category: 'emoji', pre: '🚀💫 ', post: ' 💫🚀' },
  { id: 'dec-emoji10', name: 'Gem', category: 'emoji', pre: '💎✨ ', post: ' ✨💎' },
  { id: 'dec-emoji11', name: 'Wave', category: 'emoji', pre: '🌊🐚 ', post: ' 🐚🌊' },
  { id: 'dec-emoji12', name: 'Leaf', category: 'emoji', pre: '🍃🌿 ', post: ' 🌿🍃' },
  { id: 'dec-emoji13', name: 'Butterfly Emoji', category: 'emoji', pre: '🦋✨ ', post: ' ✨🦋' },
  { id: 'dec-emoji14', name: 'Cherry Blossom', category: 'emoji', pre: '🌸💮 ', post: ' 💮🌸' },
  { id: 'dec-emoji15', name: 'Gaming', category: 'emoji', pre: '🎮🕹 ', post: ' 🕹🎮' },
  { id: 'dec-dot1', name: 'Bullet Points', category: 'dotted', pre: '• ', post: ' •' },
  { id: 'dec-dot2', name: 'Double Dots', category: 'dotted', pre: '•• ', post: ' ••' },
  { id: 'dec-dot3', name: 'Ring Dots', category: 'dotted', pre: '◦ ', post: ' ◦' },
  { id: 'dec-dot4', name: 'Diamond Dot', category: 'dotted', pre: '◇ ', post: ' ◇' },
  { id: 'dec-dot5', name: 'Triangle Dot', category: 'dotted', pre: '▹ ', post: ' ◃' },
  { id: 'dec-kaomoji1', name: 'Bear', category: 'decorated', pre: 'ʕ•ᴥ•ʔ ', post: ' ʕ•ᴥ•ʔ' },
  { id: 'dec-kaomoji2', name: 'Cat', category: 'decorated', pre: '(=^･ω･^=) ', post: ' (=^･ω･^=)' },
  { id: 'dec-kaomoji3', name: 'Happy', category: 'decorated', pre: '(◕‿◕) ', post: ' (◕‿◕)' },
  { id: 'dec-kaomoji4', name: 'Shrug', category: 'decorated', pre: '¯\\_(ツ)_/¯ ', post: ' ¯\\_(ツ)_/¯' },
  { id: 'dec-kaomoji5', name: 'Table Flip', category: 'decorated', pre: '(╯°□°)╯ ', post: ' ┻━┻' },
  { id: 'dec-med1', name: 'Cross Swords', category: 'medieval', pre: '⚔️ ', post: ' ⚔️' },
  { id: 'dec-med2', name: 'Trident', category: 'medieval', pre: '🔱 ', post: ' 🔱' },
  { id: 'dec-med3', name: 'Fleur de Lis', category: 'medieval', pre: '⚜ ', post: ' ⚜' },
  { id: 'dec-med4', name: 'Maltese Cross', category: 'medieval', pre: '✠ ', post: ' ✠' },
  { id: 'dec-med5', name: 'Dagger', category: 'medieval', pre: '† ', post: ' †' },
  { id: 'dec-med6', name: 'Double Dagger', category: 'medieval', pre: '‡ ', post: ' ‡' },
  { id: 'dec-box1', name: 'Box Frame', category: 'square', pre: '┃ ', post: ' ┃' },
  { id: 'dec-box2', name: 'Heavy Box', category: 'square', pre: '┃▶ ', post: ' ◀┃' },
  { id: 'dec-box3', name: 'Block Frame', category: 'square', pre: '█▌', post: '▐█' },
  { id: 'dec-box4', name: 'Shadow Box', category: 'square', pre: '▓▒░ ', post: ' ░▒▓' },
  { id: 'dec-mirror1', name: 'Mirror Bracket', category: 'mirrored', pre: '⎛ ', post: ' ⎞' },
  { id: 'dec-mirror2', name: 'Mirror Wave', category: 'mirrored', pre: '≈ ', post: ' ≈' },
  { id: 'dec-mirror3', name: 'Mirror Star', category: 'mirrored', pre: '⊛ ', post: ' ⊛' },
  { id: 'dec-mirror4', name: 'Mirror Diamond', category: 'mirrored', pre: '◇◈◇ ', post: ' ◇◈◇' },
];

const decoratorStyles: TextStyle[] = decorators.map(d => ({
  id: `deco-${d.id}`,
  name: d.name,
  category: d.category,
  transform: wrap(d.pre, d.post),
}));

const mixedPairs: { fontIdx: number; decoIdx: number; namePrefix: string }[] = [];
const fontKeys = [0, 1, 2, 3, 4, 5, 7, 9, 12, 13];
const decoKeys = [0, 3, 12, 15, 24, 34, 44, 48, 82, 85, 87, 88, 52, 56, 60, 64, 72, 76, 80, 90, 92, 94, 96, 100, 102, 104, 106, 108, 110, 112];

for (let fi = 0; fi < fontKeys.length; fi++) {
  for (let di = 0; di < decoKeys.length; di++) {
    if (mixedPairs.length >= 180) break;
    const fk = fontKeys[fi];
    const dk = decoKeys[di];
    if (fk < fontMappings.length && dk < decorators.length) {
      mixedPairs.push({ fontIdx: fk, decoIdx: dk, namePrefix: `${fontMappings[fk].name} + ${decorators[dk].name}` });
    }
  }
}

const mixedStyles: TextStyle[] = mixedPairs.map((mp, i) => {
  const fm = fontMappings[mp.fontIdx];
  const dec = decorators[mp.decoIdx];
  return {
    id: `mix-${i}`,
    name: mp.namePrefix,
    category: 'mixed',
    transform: wrapWithTransform(dec.pre, dec.post, (t) => mapChars(t, fm.lowerMap, fm.upperMap, fm.digitMap)),
  };
});

const extraMixed: TextStyle[] = [
  { id: 'mix-sc-heart', name: 'Small Caps Hearts', category: 'mixed', transform: (t) => '♡ ' + smallCaps(t) + ' ♡' },
  { id: 'mix-sc-star', name: 'Small Caps Stars', category: 'mixed', transform: (t) => '★ ' + smallCaps(t) + ' ★' },
  { id: 'mix-sc-arrow', name: 'Small Caps Arrows', category: 'mixed', transform: (t) => '➤ ' + smallCaps(t) + ' ➤' },
  { id: 'mix-sc-scroll', name: 'Small Caps Scroll', category: 'mixed', transform: (t) => '꧁ ' + smallCaps(t) + ' ꧂' },
  { id: 'mix-flip-heart', name: 'Flipped Hearts', category: 'mixed', transform: (t) => '♡ ' + flipText(t) + ' ♡' },
  { id: 'mix-flip-star', name: 'Flipped Stars', category: 'mixed', transform: (t) => '★ ' + flipText(t) + ' ★' },
  { id: 'mix-spaced-star', name: 'Spaced Stars', category: 'mixed', transform: (t) => '✦ ' + spaced(t) + ' ✦' },
  { id: 'mix-spaced-heart', name: 'Spaced Hearts', category: 'mixed', transform: (t) => '♡ ' + spaced(t) + ' ♡' },
  { id: 'mix-bold-crown', name: 'Bold Crown', category: 'mixed', transform: (t) => '♛ ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' ♛' },
  { id: 'mix-italic-flower', name: 'Italic Flower', category: 'mixed', transform: (t) => '✿ ' + mapChars(t, italicLower, italicUpper) + ' ✿' },
  { id: 'mix-script-sparkle', name: 'Script Sparkle', category: 'mixed', transform: (t) => '✨ ' + mapChars(t, scriptLower, scriptUpper) + ' ✨' },
  { id: 'mix-fraktur-scroll', name: 'Fraktur Scroll', category: 'mixed', transform: (t) => '꧁ ' + mapChars(t, frakturLower, frakturUpper) + ' ꧂' },
  { id: 'mix-double-diamond', name: 'Double Struck Diamond', category: 'mixed', transform: (t) => '◈ ' + mapChars(t, doubleStruckLower, doubleStruckUpper, doubleStruckDigits) + ' ◈' },
  { id: 'mix-mono-box', name: 'Mono Box', category: 'mixed', transform: (t) => '┃ ' + mapChars(t, monoLower, monoUpper, monoDigits) + ' ┃' },
  { id: 'mix-sans-fire', name: 'Sans Fire', category: 'mixed', transform: (t) => '🔥 ' + mapChars(t, sansLower, sansUpper, sansDigits) + ' 🔥' },
  { id: 'mix-bold-lightning', name: 'Bold Lightning', category: 'mixed', transform: (t) => '⚡ ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' ⚡' },
  { id: 'mix-script-rose', name: 'Script Rose', category: 'mixed', transform: (t) => '🌹 ' + mapChars(t, scriptLower, scriptUpper) + ' 🌹' },
  { id: 'mix-bold-rocket', name: 'Bold Rocket', category: 'mixed', transform: (t) => '🚀 ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' 🚀' },
  { id: 'mix-italic-butterfly', name: 'Italic Butterfly', category: 'mixed', transform: (t) => '🦋 ' + mapChars(t, italicLower, italicUpper) + ' 🦋' },
  { id: 'mix-fraktur-sword', name: 'Fraktur Sword', category: 'mixed', transform: (t) => '⚔ ' + mapChars(t, frakturLower, frakturUpper) + ' ⚔' },
  { id: 'mix-bold-gem', name: 'Bold Gem', category: 'mixed', transform: (t) => '💎 ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' 💎' },
  { id: 'mix-sans-wave', name: 'Sans Wave', category: 'mixed', transform: (t) => '🌊 ' + mapChars(t, sansLower, sansUpper, sansDigits) + ' 🌊' },
  { id: 'mix-script-moon', name: 'Script Moon', category: 'mixed', transform: (t) => '☽ ' + mapChars(t, scriptLower, scriptUpper) + ' ☾' },
  { id: 'mix-bold-music', name: 'Bold Music', category: 'mixed', transform: (t) => '♪♫ ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' ♫♪' },
  { id: 'mix-double-struck-star', name: 'Double Star', category: 'mixed', transform: (t) => '⋆ ' + mapChars(t, doubleStruckLower, doubleStruckUpper, doubleStruckDigits) + ' ⋆' },
  { id: 'mix-mono-arrow', name: 'Mono Arrow', category: 'mixed', transform: (t) => '» ' + mapChars(t, monoLower, monoUpper, monoDigits) + ' «' },
  { id: 'mix-fullwidth-bracket', name: 'Fullwidth Bracket', category: 'mixed', transform: (t) => '【' + mapChars(t, fullwidthLower, fullwidthUpper, fullwidthDigits) + '】' },
  { id: 'mix-strike-heart', name: 'Strike Hearts', category: 'mixed', transform: (t) => '♡ ' + addStrikethrough(t) + ' ♡' },
  { id: 'mix-underline-star', name: 'Underline Stars', category: 'mixed', transform: (t) => '★ ' + addUnderline(t) + ' ★' },
  { id: 'mix-bold-scroll-fire', name: 'Bold Scroll Fire', category: 'mixed', transform: (t) => '꧁🔥 ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' 🔥꧂' },
  { id: 'mix-script-love', name: 'Script Love Border', category: 'mixed', transform: (t) => '•♥•.¸¸.•´ ' + mapChars(t, scriptLower, scriptUpper) + ' `•.¸¸.•♥•' },
  { id: 'mix-fraktur-gothic', name: 'Fraktur Gothic', category: 'mixed', transform: (t) => '†•† ' + mapChars(t, frakturLower, frakturUpper) + ' †•†' },
  { id: 'mix-bold-neon', name: 'Bold Neon', category: 'mixed', transform: (t) => '▓▒░ ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' ░▒▓' },
  { id: 'mix-italic-vine', name: 'Italic Vine', category: 'mixed', transform: (t) => '⊱✿⊰ ' + mapChars(t, italicLower, italicUpper) + ' ⊱✿⊰' },
  { id: 'mix-sans-gaming', name: 'Sans Gaming', category: 'mixed', transform: (t) => '🎮 ' + mapChars(t, sansLower, sansUpper, sansDigits) + ' 🎮' },
  { id: 'mix-bold-galaxy', name: 'Bold Galaxy', category: 'mixed', transform: (t) => '🌌 ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' 🌌' },
  { id: 'mix-sc-crown-heart', name: 'Small Caps Crown', category: 'mixed', transform: (t) => '♛♡ ' + smallCaps(t) + ' ♡♛' },
  { id: 'mix-bold-cherry', name: 'Bold Cherry', category: 'mixed', transform: (t) => '🌸 ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' 🌸' },
  { id: 'mix-script-leaf', name: 'Script Leaf', category: 'mixed', transform: (t) => '🍃 ' + mapChars(t, scriptLower, scriptUpper) + ' 🍃' },
  { id: 'mix-mono-skull', name: 'Mono Skull', category: 'mixed', transform: (t) => '☠ ' + mapChars(t, monoLower, monoUpper, monoDigits) + ' ☠' },
  { id: 'mix-bold-peace', name: 'Bold Peace', category: 'mixed', transform: (t) => '☮ ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' ☮' },
  { id: 'mix-italic-anchor', name: 'Italic Anchor', category: 'mixed', transform: (t) => '⚓ ' + mapChars(t, italicLower, italicUpper) + ' ⚓' },
  { id: 'mix-script-snow', name: 'Script Snow', category: 'mixed', transform: (t) => '❄ ' + mapChars(t, scriptLower, scriptUpper) + ' ❄' },
  { id: 'mix-bold-infinity', name: 'Bold Infinity', category: 'mixed', transform: (t) => '∞ ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' ∞' },
  { id: 'mix-sans-sun', name: 'Sans Sun', category: 'mixed', transform: (t) => '☀ ' + mapChars(t, sansLower, sansUpper, sansDigits) + ' ☀' },
  { id: 'mix-double-moon', name: 'Double Moon', category: 'mixed', transform: (t) => '☽ ' + mapChars(t, doubleStruckLower, doubleStruckUpper, doubleStruckDigits) + ' ☾' },
  { id: 'mix-fraktur-fleur', name: 'Fraktur Fleur', category: 'mixed', transform: (t) => '⚜ ' + mapChars(t, frakturLower, frakturUpper) + ' ⚜' },
  { id: 'mix-bold-trident', name: 'Bold Trident', category: 'mixed', transform: (t) => '🔱 ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' 🔱' },
  { id: 'mix-italic-celtic', name: 'Italic Celtic', category: 'mixed', transform: (t) => '᚛ ' + mapChars(t, italicLower, italicUpper) + ' ᚜' },
  { id: 'mix-script-rainbow', name: 'Script Rainbow', category: 'mixed', transform: (t) => '🌈 ' + mapChars(t, scriptLower, scriptUpper) + ' 🌈' },
  { id: 'mix-bold-rocket-star', name: 'Bold Rocket Star', category: 'mixed', transform: (t) => '🚀✨ ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' ✨🚀' },
  { id: 'mix-italic-heart-fire', name: 'Italic Heart Fire', category: 'mixed', transform: (t) => '❤🔥 ' + mapChars(t, italicLower, italicUpper) + ' 🔥❤' },
  { id: 'mix-script-crown-gem', name: 'Script Crown Gem', category: 'mixed', transform: (t) => '👑💎 ' + mapChars(t, scriptLower, scriptUpper) + ' 💎👑' },
  { id: 'mix-fraktur-cross', name: 'Fraktur Cross', category: 'mixed', transform: (t) => '✠ ' + mapChars(t, frakturLower, frakturUpper) + ' ✠' },
  { id: 'mix-bold-dagger', name: 'Bold Dagger', category: 'mixed', transform: (t) => '‡ ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' ‡' },
  { id: 'mix-sans-block', name: 'Sans Block', category: 'mixed', transform: (t) => '█▌' + mapChars(t, sansLower, sansUpper, sansDigits) + '▐█' },
  { id: 'mix-mono-shadow', name: 'Mono Shadow', category: 'mixed', transform: (t) => '▓▒░ ' + mapChars(t, monoLower, monoUpper, monoDigits) + ' ░▒▓' },
  { id: 'mix-bold-angle', name: 'Bold Angle', category: 'mixed', transform: (t) => '《' + mapChars(t, boldLower, boldUpper, boldDigits) + '》' },
  { id: 'mix-italic-tortoise', name: 'Italic Tortoise', category: 'mixed', transform: (t) => '〔' + mapChars(t, italicLower, italicUpper) + '〕' },
  { id: 'mix-script-heavy', name: 'Script Heavy', category: 'mixed', transform: (t) => '❮' + mapChars(t, scriptLower, scriptUpper) + '❯' },
  { id: 'mix-bold-ornate', name: 'Bold Ornate', category: 'mixed', transform: (t) => '╔═══╗ ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' ╚═══╝' },
  { id: 'mix-spaced-dot', name: 'Spaced Dotted', category: 'mixed', transform: (t) => '•·.·´ ' + spaced(t) + ' `·.·•' },
  { id: 'mix-spaced-wave', name: 'Spaced Wave', category: 'mixed', transform: (t) => '≋ ' + spaced(t) + ' ≋' },
  { id: 'mix-sc-diamond', name: 'Small Caps Diamond', category: 'mixed', transform: (t) => '◈ ' + smallCaps(t) + ' ◈' },
  { id: 'mix-sc-lotus', name: 'Small Caps Lotus', category: 'mixed', transform: (t) => '❁ ' + smallCaps(t) + ' ❁' },
  { id: 'mix-sc-butterfly', name: 'Small Caps Butterfly', category: 'mixed', transform: (t) => '⊱✿⊰ ' + smallCaps(t) + ' ⊱✿⊰' },
  { id: 'mix-flip-scroll', name: 'Flipped Scroll', category: 'mixed', transform: (t) => '꧁ ' + flipText(t) + ' ꧂' },
  { id: 'mix-flip-crown', name: 'Flipped Crown', category: 'mixed', transform: (t) => '♛ ' + flipText(t) + ' ♛' },
  { id: 'mix-flip-fire', name: 'Flipped Fire', category: 'mixed', transform: (t) => '🔥 ' + flipText(t) + ' 🔥' },
  { id: 'mix-super-star', name: 'Superscript Stars', category: 'mixed', transform: (t) => '★ ' + superscript(t) + ' ★' },
  { id: 'mix-super-heart', name: 'Superscript Hearts', category: 'mixed', transform: (t) => '♡ ' + superscript(t) + ' ♡' },
  { id: 'mix-bold-kaomoji', name: 'Bold Bear', category: 'mixed', transform: (t) => 'ʕ•ᴥ•ʔ ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' ʕ•ᴥ•ʔ' },
  { id: 'mix-italic-cat', name: 'Italic Cat', category: 'mixed', transform: (t) => '(=^･ω･^=) ' + mapChars(t, italicLower, italicUpper) + ' (=^･ω･^=)' },
  { id: 'mix-script-happy', name: 'Script Happy', category: 'mixed', transform: (t) => '(◕‿◕) ' + mapChars(t, scriptLower, scriptUpper) + ' (◕‿◕)' },
  { id: 'mix-bold-shrug', name: 'Bold Shrug', category: 'mixed', transform: (t) => '¯\\_(ツ)_/¯ ' + mapChars(t, boldLower, boldUpper, boldDigits) },
  { id: 'mix-sans-sparkle-gem', name: 'Sans Sparkle Gem', category: 'mixed', transform: (t) => '✨💎 ' + mapChars(t, sansLower, sansUpper, sansDigits) + ' 💎✨' },
  { id: 'mix-bold-line-star', name: 'Bold Line Stars', category: 'mixed', transform: (t) => '━━━★ ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' ★━━━' },
  { id: 'mix-italic-line-heart', name: 'Italic Line Hearts', category: 'mixed', transform: (t) => '━━♡━━ ' + mapChars(t, italicLower, italicUpper) + ' ━━♡━━' },
  { id: 'mix-script-line-diamond', name: 'Script Line Diamond', category: 'mixed', transform: (t) => '━◆━ ' + mapChars(t, scriptLower, scriptUpper) + ' ━◆━' },
  { id: 'mix-bold-box-arrow', name: 'Bold Box Arrow', category: 'mixed', transform: (t) => '┃▶ ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' ◀┃' },
  { id: 'mix-fraktur-mirror', name: 'Fraktur Mirror', category: 'mixed', transform: (t) => '◇◈◇ ' + mapChars(t, frakturLower, frakturUpper) + ' ◇◈◇' },
  { id: 'mix-sans-bullet', name: 'Sans Bullet', category: 'mixed', transform: (t) => '• ' + mapChars(t, sansLower, sansUpper, sansDigits) + ' •' },
  { id: 'mix-double-ring', name: 'Double Ring', category: 'mixed', transform: (t) => '◦ ' + mapChars(t, doubleStruckLower, doubleStruckUpper, doubleStruckDigits) + ' ◦' },
  { id: 'mix-mono-triangle', name: 'Mono Triangle', category: 'mixed', transform: (t) => '▹ ' + mapChars(t, monoLower, monoUpper, monoDigits) + ' ◃' },
  { id: 'mix-bold-wave-emoji', name: 'Bold Wave', category: 'mixed', transform: (t) => '🌊🐚 ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' 🐚🌊' },
  { id: 'mix-italic-leaf-emoji', name: 'Italic Leaf', category: 'mixed', transform: (t) => '🍃🌿 ' + mapChars(t, italicLower, italicUpper) + ' 🌿🍃' },
  { id: 'mix-script-ghost', name: 'Script Ghost', category: 'mixed', transform: (t) => '👻 ' + mapChars(t, scriptLower, scriptUpper) + ' 👻' },
  { id: 'mix-bold-cool', name: 'Bold Cool', category: 'mixed', transform: (t) => '😎🤙 ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' 🤙😎' },
  { id: 'mix-sans-gaming-ctrl', name: 'Sans Gaming', category: 'mixed', transform: (t) => '🎮🕹 ' + mapChars(t, sansLower, sansUpper, sansDigits) + ' 🕹🎮' },
  { id: 'mix-bold-dollar', name: 'Bold Dollar', category: 'mixed', transform: (t) => '$ ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' $' },
  { id: 'mix-italic-euro', name: 'Italic Euro', category: 'mixed', transform: (t) => '€ ' + mapChars(t, italicLower, italicUpper) + ' €' },
  { id: 'mix-script-bitcoin', name: 'Script Bitcoin', category: 'mixed', transform: (t) => '₿ ' + mapChars(t, scriptLower, scriptUpper) + ' ₿' },
  { id: 'mix-bold-rupee', name: 'Bold Rupee', category: 'mixed', transform: (t) => '₹ ' + mapChars(t, boldLower, boldUpper, boldDigits) + ' ₹' },
  { id: 'mix-sans-taka', name: 'Sans Taka', category: 'mixed', transform: (t) => '৳ ' + mapChars(t, sansLower, sansUpper, sansDigits) + ' ৳' },
  { id: 'mix-spaced-crown', name: 'Spaced Crown', category: 'mixed', transform: (t) => '♛ ' + spaced(t) + ' ♛' },
  { id: 'mix-spaced-diamond', name: 'Spaced Diamond', category: 'mixed', transform: (t) => '◈ ' + spaced(t) + ' ◈' },
  { id: 'mix-spaced-fire', name: 'Spaced Fire', category: 'mixed', transform: (t) => '🔥 ' + spaced(t) + ' 🔥' },
  { id: 'mix-spaced-scroll', name: 'Spaced Scroll', category: 'mixed', transform: (t) => '꧁ ' + spaced(t) + ' ꧂' },
  { id: 'mix-sc-music', name: 'Small Caps Music', category: 'mixed', transform: (t) => '♪♫ ' + smallCaps(t) + ' ♫♪' },
  { id: 'mix-sc-sun', name: 'Small Caps Sun', category: 'mixed', transform: (t) => '☀ ' + smallCaps(t) + ' ☀' },
  { id: 'mix-sc-moon', name: 'Small Caps Moon', category: 'mixed', transform: (t) => '☽ ' + smallCaps(t) + ' ☾' },
  { id: 'mix-sc-peace', name: 'Small Caps Peace', category: 'mixed', transform: (t) => '☮ ' + smallCaps(t) + ' ☮' },
  { id: 'mix-sc-infinity', name: 'Small Caps Infinity', category: 'mixed', transform: (t) => '∞ ' + smallCaps(t) + ' ∞' },
  { id: 'mix-flip-lightning', name: 'Flipped Lightning', category: 'mixed', transform: (t) => '⚡ ' + flipText(t) + ' ⚡' },
  { id: 'mix-flip-gem', name: 'Flipped Gem', category: 'mixed', transform: (t) => '💎 ' + flipText(t) + ' 💎' },
  { id: 'mix-flip-music', name: 'Flipped Music', category: 'mixed', transform: (t) => '♪ ' + flipText(t) + ' ♪' },
  { id: 'mix-flip-anchor', name: 'Flipped Anchor', category: 'mixed', transform: (t) => '⚓ ' + flipText(t) + ' ⚓' },
  { id: 'mix-bold-it-heart', name: 'Bold Italic Hearts', category: 'mixed', transform: (t) => '♡ ' + mapChars(t, boldItalicLower, boldItalicUpper) + ' ♡' },
  { id: 'mix-bold-it-star', name: 'Bold Italic Stars', category: 'mixed', transform: (t) => '★ ' + mapChars(t, boldItalicLower, boldItalicUpper) + ' ★' },
  { id: 'mix-bold-it-scroll', name: 'Bold Italic Scroll', category: 'mixed', transform: (t) => '꧁ ' + mapChars(t, boldItalicLower, boldItalicUpper) + ' ꧂' },
  { id: 'mix-bold-script-heart', name: 'Bold Script Hearts', category: 'mixed', transform: (t) => '♡ ' + mapChars(t, boldScriptLower, boldScriptUpper) + ' ♡' },
  { id: 'mix-bold-script-star', name: 'Bold Script Stars', category: 'mixed', transform: (t) => '★ ' + mapChars(t, boldScriptLower, boldScriptUpper) + ' ★' },
  { id: 'mix-bold-script-sparkle', name: 'Bold Script Sparkle', category: 'mixed', transform: (t) => '✨ ' + mapChars(t, boldScriptLower, boldScriptUpper) + ' ✨' },
  { id: 'mix-bold-fraktur-heart', name: 'Bold Fraktur Hearts', category: 'mixed', transform: (t) => '♡ ' + mapChars(t, boldFrakturLower, boldFrakturUpper) + ' ♡' },
  { id: 'mix-bold-fraktur-sword', name: 'Bold Fraktur Sword', category: 'mixed', transform: (t) => '⚔ ' + mapChars(t, boldFrakturLower, boldFrakturUpper) + ' ⚔' },
  { id: 'mix-bold-fraktur-scroll', name: 'Bold Fraktur Scroll', category: 'mixed', transform: (t) => '꧁ ' + mapChars(t, boldFrakturLower, boldFrakturUpper) + ' ꧂' },
  { id: 'mix-sans-it-heart', name: 'Sans Italic Hearts', category: 'mixed', transform: (t) => '♡ ' + mapChars(t, sansItalicLower, sansItalicUpper) + ' ♡' },
  { id: 'mix-sans-it-sparkle', name: 'Sans Italic Sparkle', category: 'mixed', transform: (t) => '✨ ' + mapChars(t, sansItalicLower, sansItalicUpper) + ' ✨' },
  { id: 'mix-sans-bold-it-fire', name: 'Sans Bold Italic Fire', category: 'mixed', transform: (t) => '🔥 ' + mapChars(t, sansBoldItalicLower, sansBoldItalicUpper) + ' 🔥' },
  { id: 'mix-sans-bold-it-crown', name: 'Sans Bold Italic Crown', category: 'mixed', transform: (t) => '♛ ' + mapChars(t, sansBoldItalicLower, sansBoldItalicUpper) + ' ♛' },
  { id: 'mix-fullwidth-heart', name: 'Fullwidth Hearts', category: 'mixed', transform: (t) => '♡ ' + mapChars(t, fullwidthLower, fullwidthUpper, fullwidthDigits) + ' ♡' },
  { id: 'mix-fullwidth-star', name: 'Fullwidth Stars', category: 'mixed', transform: (t) => '★ ' + mapChars(t, fullwidthLower, fullwidthUpper, fullwidthDigits) + ' ★' },
  { id: 'mix-circled-sparkle', name: 'Circled Sparkle', category: 'mixed', transform: (t) => '✨ ' + mapChars(t, circledLower, circledUpper, circledDigits) + ' ✨' },
  { id: 'mix-circled-heart', name: 'Circled Hearts', category: 'mixed', transform: (t) => '♡ ' + mapChars(t, circledLower, circledUpper, circledDigits) + ' ♡' },
  { id: 'mix-neg-squared-fire', name: 'Neg Squared Fire', category: 'mixed', transform: (t) => '🔥 ' + mapChars(t, upper.split('').map((_, i) => negSquaredUpper[i]), negSquaredUpper) + ' 🔥' },
  { id: 'mix-neg-squared-star', name: 'Neg Squared Stars', category: 'mixed', transform: (t) => '★ ' + mapChars(t, upper.split('').map((_, i) => negSquaredUpper[i]), negSquaredUpper) + ' ★' },
  { id: 'mix-squared-crown', name: 'Squared Crown', category: 'mixed', transform: (t) => '♛ ' + mapChars(t, upper.split('').map((_, i) => squaredUpper[i]), squaredUpper) + ' ♛' },
  { id: 'mix-parenthesized-star', name: 'Parenthesized Stars', category: 'mixed', transform: (t) => '★ ' + mapChars(t, parenthesizedLower, parenthesizedLower) + ' ★' },
];

const bubbleStyles: TextStyle[] = [
  { id: 'bubble-white', name: 'White Bubble', category: 'bubble', transform: (t) => mapChars(t, circledLower, circledUpper, circledDigits) },
  { id: 'bubble-black', name: 'Black Bubble', category: 'bubble', transform: (t) => mapChars(t, circledLower, negCircledUpper) },
  { id: 'bubble-heart', name: 'Bubble Hearts', category: 'bubble', transform: (t) => '♡ ' + mapChars(t, circledLower, circledUpper, circledDigits) + ' ♡' },
  { id: 'bubble-star', name: 'Bubble Stars', category: 'bubble', transform: (t) => '★ ' + mapChars(t, circledLower, circledUpper, circledDigits) + ' ★' },
  { id: 'bubble-sparkle', name: 'Bubble Sparkle', category: 'bubble', transform: (t) => '✨ ' + mapChars(t, circledLower, circledUpper, circledDigits) + ' ✨' },
  { id: 'bubble-arrow', name: 'Bubble Arrow', category: 'bubble', transform: (t) => '➤ ' + mapChars(t, circledLower, circledUpper, circledDigits) + ' ➤' },
  { id: 'bubble-crown', name: 'Bubble Crown', category: 'bubble', transform: (t) => '♛ ' + mapChars(t, circledLower, circledUpper, circledDigits) + ' ♛' },
  { id: 'bubble-fire', name: 'Bubble Fire', category: 'bubble', transform: (t) => '🔥 ' + mapChars(t, circledLower, circledUpper, circledDigits) + ' 🔥' },
  { id: 'bubble-diamond', name: 'Bubble Diamond', category: 'bubble', transform: (t) => '◈ ' + mapChars(t, circledLower, circledUpper, circledDigits) + ' ◈' },
  { id: 'bubble-music', name: 'Bubble Music', category: 'bubble', transform: (t) => '♪ ' + mapChars(t, circledLower, circledUpper, circledDigits) + ' ♪' },
  { id: 'bubble-black-heart', name: 'Black Bubble Hearts', category: 'bubble', transform: (t) => '♡ ' + mapChars(t, circledLower, negCircledUpper) + ' ♡' },
  { id: 'bubble-black-star', name: 'Black Bubble Stars', category: 'bubble', transform: (t) => '★ ' + mapChars(t, circledLower, negCircledUpper) + ' ★' },
  { id: 'bubble-scroll', name: 'Bubble Scroll', category: 'bubble', transform: (t) => '꧁ ' + mapChars(t, circledLower, circledUpper, circledDigits) + ' ꧂' },
  { id: 'bubble-bracket', name: 'Bubble Bracket', category: 'bubble', transform: (t) => '【' + mapChars(t, circledLower, circledUpper, circledDigits) + '】' },
  { id: 'bubble-black-scroll', name: 'Black Bubble Scroll', category: 'bubble', transform: (t) => '꧁ ' + mapChars(t, circledLower, negCircledUpper) + ' ꧂' },
  { id: 'bubble-lightning', name: 'Bubble Lightning', category: 'bubble', transform: (t) => '⚡ ' + mapChars(t, circledLower, circledUpper, circledDigits) + ' ⚡' },
  { id: 'bubble-rose', name: 'Bubble Rose', category: 'bubble', transform: (t) => '🌹 ' + mapChars(t, circledLower, circledUpper, circledDigits) + ' 🌹' },
  { id: 'bubble-sword', name: 'Bubble Sword', category: 'bubble', transform: (t) => '⚔ ' + mapChars(t, circledLower, circledUpper, circledDigits) + ' ⚔' },
  { id: 'bubble-moon', name: 'Bubble Moon', category: 'bubble', transform: (t) => '☽ ' + mapChars(t, circledLower, circledUpper, circledDigits) + ' ☾' },
  { id: 'bubble-infinity', name: 'Bubble Infinity', category: 'bubble', transform: (t) => '∞ ' + mapChars(t, circledLower, circledUpper, circledDigits) + ' ∞' },
  { id: 'bubble-floral', name: 'Bubble Floral', category: 'bubble', transform: (t) => '✿ ' + mapChars(t, circledLower, circledUpper, circledDigits) + ' ✿' },
  { id: 'bubble-gem', name: 'Bubble Gem', category: 'bubble', transform: (t) => '💎 ' + mapChars(t, circledLower, circledUpper, circledDigits) + ' 💎' },
  { id: 'bubble-wave', name: 'Bubble Wave', category: 'bubble', transform: (t) => '🌊 ' + mapChars(t, circledLower, circledUpper, circledDigits) + ' 🌊' },
];

export const textStyles: TextStyle[] = [
  ...fontStyles,
  ...additionalFontStyles,
  ...decoratorStyles,
  ...mixedStyles,
  ...extraMixed,
  ...bubbleStyles,
];

export const bioTemplates: BioTemplate[] = [
  { id: 'bio-min-1', name: 'Simple Clean', category: 'minimal', template: '{{name}}\n{{bio}}\n{{links}}' },
  { id: 'bio-min-2', name: 'Dash Divider', category: 'minimal', template: '{{name}}\n━━━━━━━━━━\n{{bio}}\n{{links}}' },
  { id: 'bio-min-3', name: 'Dot Separator', category: 'minimal', template: '{{name}} • {{bio}}\n{{links}}' },
  { id: 'bio-min-4', name: 'Line Bio', category: 'minimal', template: '{{name}} | {{bio}} | {{links}}' },
  { id: 'bio-min-5', name: 'Arrow Points', category: 'minimal', template: '→ {{name}}\n→ {{bio}}\n→ {{links}}' },
  { id: 'bio-min-6', name: 'Bullet Bio', category: 'minimal', template: '• {{name}}\n• {{bio}}\n• {{links}}' },
  { id: 'bio-min-7', name: 'Colon Format', category: 'minimal', template: 'Name: {{name}}\nAbout: {{bio}}\nLinks: {{links}}' },
  { id: 'bio-min-8', name: 'Slash Style', category: 'minimal', template: '{{name}} / {{bio}} / {{links}}' },

  { id: 'bio-aes-1', name: 'Aesthetic Stars', category: 'aesthetic', template: '✧ {{name}} ✧\n✦ {{bio}} ✦\n{{emoji}} {{links}}' },
  { id: 'bio-aes-2', name: 'Sparkle Bio', category: 'aesthetic', template: '✨ {{name}} ✨\n⊹ {{bio}} ⊹\n{{links}}' },
  { id: 'bio-aes-3', name: 'Flower Crown', category: 'aesthetic', template: '🌸 {{name}} 🌸\n✿ {{bio}} ✿\n{{links}}' },
  { id: 'bio-aes-4', name: 'Moon Phase', category: 'aesthetic', template: '☽ {{name}} ☾\n✧ {{bio}} ✧\n{{links}}' },
  { id: 'bio-aes-5', name: 'Cloud Dream', category: 'aesthetic', template: '☁ {{name}} ☁\n{{bio}}\n{{emoji}} {{links}}' },
  { id: 'bio-aes-6', name: 'Butterfly Soul', category: 'aesthetic', template: '🦋 {{name}}\n✧ {{bio}}\n✦ {{links}}' },
  { id: 'bio-aes-7', name: 'Star Dust', category: 'aesthetic', template: '⋆⁺₊⋆ {{name}} ⋆₊⁺⋆\n{{bio}}\n{{links}}' },
  { id: 'bio-aes-8', name: 'Crystal Clear', category: 'aesthetic', template: '◇ {{name}} ◇\n◈ {{bio}} ◈\n{{links}}' },

  { id: 'bio-pro-1', name: 'Business Card', category: 'professional', template: '{{name}}\n{{bio}}\n━━━━━━━━━━\n{{links}}' },
  { id: 'bio-pro-2', name: 'Corporate', category: 'professional', template: '▪ {{name}}\n▪ {{bio}}\n▪ {{links}}' },
  { id: 'bio-pro-3', name: 'Executive', category: 'professional', template: '【{{name}}】\n{{bio}}\n{{links}}' },
  { id: 'bio-pro-4', name: 'Resume Style', category: 'professional', template: '{{name}} | Professional\n{{bio}}\nConnect: {{links}}' },
  { id: 'bio-pro-5', name: 'LinkedIn Style', category: 'professional', template: '{{name}}\n{{bio}}\n\nLet\'s connect: {{links}}' },
  { id: 'bio-pro-6', name: 'Consultant', category: 'professional', template: '{{name}} — Consultant\n{{bio}}\nReach out: {{links}}' },
  { id: 'bio-pro-7', name: 'Founder Bio', category: 'professional', template: '{{name}} | Founder & CEO\n{{bio}}\n{{links}}' },
  { id: 'bio-pro-8', name: 'Speaker Bio', category: 'professional', template: '🎤 {{name}}\n{{bio}}\n\nBooking: {{links}}' },

  { id: 'bio-gam-1', name: 'Gamer Tag', category: 'gaming', template: '🎮 {{name}} 🎮\n{{bio}}\n{{emoji}} {{links}}' },
  { id: 'bio-gam-2', name: 'Pro Gamer', category: 'gaming', template: '⚔ {{name}} ⚔\nLevel: MAX\n{{bio}}\n{{links}}' },
  { id: 'bio-gam-3', name: 'GG Style', category: 'gaming', template: '┏━━━ GG ━━━┓\n  {{name}}\n  {{bio}}\n┗━━━━━━━━━━┛\n{{links}}' },
  { id: 'bio-gam-4', name: 'Streamer', category: 'gaming', template: '🔴 LIVE | {{name}}\n{{bio}}\nWatch: {{links}}' },
  { id: 'bio-gam-5', name: 'Boss Level', category: 'gaming', template: '☠ {{name}} ☠\n🎮 {{bio}}\n⚡ {{links}}' },
  { id: 'bio-gam-6', name: 'Achievement', category: 'gaming', template: '🏆 Achievement Unlocked\n{{name}}\n{{bio}}\n{{links}}' },
  { id: 'bio-gam-7', name: 'Loading Screen', category: 'gaming', template: '▓▒░ {{name}} ░▒▓\n{{bio}}\nLoading... {{links}}' },

  { id: 'bio-rom-1', name: 'Love Letter', category: 'romantic', template: '♡ {{name}} ♡\n{{bio}}\n{{emoji}} {{links}}' },
  { id: 'bio-rom-2', name: 'Rose Garden', category: 'romantic', template: '🌹 {{name}} 🌹\n{{bio}}\n❤ {{links}}' },
  { id: 'bio-rom-3', name: 'Cupid Arrow', category: 'romantic', template: '❥ {{name}}\n💕 {{bio}}\n{{links}}' },
  { id: 'bio-rom-4', name: 'Heart Border', category: 'romantic', template: '•♥•.¸¸.•´ {{name}} `•.¸¸.•♥•\n{{bio}}\n{{links}}' },
  { id: 'bio-rom-5', name: 'Forever Love', category: 'romantic', template: '∞ {{name}} ∞\n♡ {{bio}}\n{{links}}' },
  { id: 'bio-rom-6', name: 'Heart Crown', category: 'romantic', template: '♛♡ {{name}} ♡♛\n{{bio}}\n♡ {{links}}' },
  { id: 'bio-rom-7', name: 'Soulmate', category: 'romantic', template: '💕 {{name}} 💕\nSoulmate vibes ✨\n{{bio}}\n{{links}}' },

  { id: 'bio-mot-1', name: 'Rise Up', category: 'motivational', template: '🔥 {{name}} 🔥\n{{bio}}\nNever give up! {{emoji}}\n{{links}}' },
  { id: 'bio-mot-2', name: 'Grind Mode', category: 'motivational', template: '💪 {{name}}\n{{bio}}\nHustle hard {{emoji}}\n{{links}}' },
  { id: 'bio-mot-3', name: 'Dream Big', category: 'motivational', template: '✨ Dream Big ✨\n{{name}}\n{{bio}}\n{{links}}' },
  { id: 'bio-mot-4', name: 'Champion', category: 'motivational', template: '🏆 {{name}} 🏆\n{{bio}}\nWinning mindset\n{{links}}' },
  { id: 'bio-mot-5', name: 'Fearless', category: 'motivational', template: '⚡ {{name}}\nFearless & Focused\n{{bio}}\n{{links}}' },
  { id: 'bio-mot-6', name: 'Level Up', category: 'motivational', template: '📈 Level Up\n{{name}}\n{{bio}}\n{{links}}' },
  { id: 'bio-mot-7', name: 'Boss Mode', category: 'motivational', template: '👑 Boss Mode ON\n{{name}}\n{{bio}}\n{{links}}' },

  { id: 'bio-fun-1', name: 'Comedy King', category: 'funny', template: '😂 {{name}} 😂\n{{bio}}\n{{emoji}} {{links}}' },
  { id: 'bio-fun-2', name: 'Meme Lord', category: 'funny', template: '🤣 {{name}} | Professional Memer\n{{bio}}\n{{links}}' },
  { id: 'bio-fun-3', name: 'Sarcasm Alert', category: 'funny', template: '⚠ {{name}} ⚠\nSarcasm Level: Expert\n{{bio}}\n{{links}}' },
  { id: 'bio-fun-4', name: 'Pizza Lover', category: 'funny', template: '🍕 {{name}}\n{{bio}}\nPowered by pizza 🍕\n{{links}}' },
  { id: 'bio-fun-5', name: 'Error 404', category: 'funny', template: 'ERROR 404: {{name}}\nBio not found\n{{bio}}\n{{links}}' },
  { id: 'bio-fun-6', name: 'WiFi Person', category: 'funny', template: '📶 {{name}}\n{{bio}}\nStrength: Full bars\n{{links}}' },
  { id: 'bio-fun-7', name: 'Nap Champion', category: 'funny', template: '💤 {{name}} 💤\n{{bio}}\nProfessional napper\n{{links}}' },

  { id: 'bio-soc-1', name: 'Social Star', category: 'social', template: '📱 {{name}}\n{{bio}}\nFollow me {{emoji}}\n{{links}}' },
  { id: 'bio-soc-2', name: 'Influencer', category: 'social', template: '✨ {{name}} ✨\nContent Creator\n{{bio}}\n{{links}}' },
  { id: 'bio-soc-3', name: 'DM Open', category: 'social', template: '📩 DMs Open\n{{name}}\n{{bio}}\n{{links}}' },
  { id: 'bio-soc-4', name: 'Collab', category: 'social', template: '🤝 {{name}}\n{{bio}}\nOpen for collabs!\n{{links}}' },
  { id: 'bio-soc-5', name: 'Brand Ambassador', category: 'social', template: '🌟 {{name}} | Ambassador\n{{bio}}\n{{links}}' },
  { id: 'bio-soc-6', name: 'Follow Trail', category: 'social', template: '👆 {{name}}\n{{bio}}\n👇 Follow & Connect\n{{links}}' },
  { id: 'bio-soc-7', name: 'Viral', category: 'social', template: '🔥 {{name}}\nGoing viral ✨\n{{bio}}\n{{links}}' },

  { id: 'bio-mus-1', name: 'Music Soul', category: 'music', template: '🎵 {{name}} 🎵\n{{bio}}\nListen: {{links}}' },
  { id: 'bio-mus-2', name: 'Beat Drop', category: 'music', template: '🎧 {{name}}\n♪♫ {{bio}} ♫♪\n{{links}}' },
  { id: 'bio-mus-3', name: 'Mic Check', category: 'music', template: '🎤 {{name}} | Artist\n{{bio}}\nNew music: {{links}}' },
  { id: 'bio-mus-4', name: 'Vinyl', category: 'music', template: '🎶 {{name}}\n{{bio}}\n📀 Latest tracks\n{{links}}' },
  { id: 'bio-mus-5', name: 'Concert', category: 'music', template: '🎸 {{name}} 🎸\n{{bio}}\nTour dates: {{links}}' },
  { id: 'bio-mus-6', name: 'DJ Bio', category: 'music', template: '🎧 DJ {{name}}\n{{bio}}\nBookings: {{links}}' },
  { id: 'bio-mus-7', name: 'Lyrical', category: 'music', template: '♫ {{name}}\n"{{bio}}"\n🎵 {{links}}' },

  { id: 'bio-art-1', name: 'Gallery', category: 'art', template: '🎨 {{name}} | Artist\n{{bio}}\nPortfolio: {{links}}' },
  { id: 'bio-art-2', name: 'Canvas', category: 'art', template: '🖌 {{name}}\n{{bio}}\nArt: {{links}}' },
  { id: 'bio-art-3', name: 'Creative Soul', category: 'art', template: '✏ {{name}}\nCreating beauty ✨\n{{bio}}\n{{links}}' },
  { id: 'bio-art-4', name: 'Palette', category: 'art', template: '🎨 {{name}}\n{{bio}}\n🖼 Gallery: {{links}}' },
  { id: 'bio-art-5', name: 'Sculptor', category: 'art', template: '🗿 {{name}} | Sculptor\n{{bio}}\n{{links}}' },
  { id: 'bio-art-6', name: 'Designer', category: 'art', template: '📐 {{name}} | Designer\n{{bio}}\nWork: {{links}}' },
  { id: 'bio-art-7', name: 'Photographer', category: 'art', template: '📸 {{name}}\n{{bio}}\nGallery: {{links}}' },

  { id: 'bio-tech-1', name: 'Developer', category: 'tech', template: '💻 {{name}} | Developer\n{{bio}}\nGitHub: {{links}}' },
  { id: 'bio-tech-2', name: 'Code Life', category: 'tech', template: '< {{name}} />\n{{bio}}\n{{links}}' },
  { id: 'bio-tech-3', name: 'Hacker', category: 'tech', template: '🖥 {{name}}\n{{bio}}\nBuilding the future\n{{links}}' },
  { id: 'bio-tech-4', name: 'Startup', category: 'tech', template: '🚀 {{name}} | Founder\n{{bio}}\n{{links}}' },
  { id: 'bio-tech-5', name: 'AI Engineer', category: 'tech', template: '🤖 {{name}}\n{{bio}}\nAI/ML Engineer\n{{links}}' },
  { id: 'bio-tech-6', name: 'System Admin', category: 'tech', template: '⚙ {{name}} | SysAdmin\n{{bio}}\n{{links}}' },
  { id: 'bio-tech-7', name: 'Full Stack', category: 'tech', template: '🔧 {{name}}\nFull Stack Dev\n{{bio}}\n{{links}}' },

  { id: 'bio-fit-1', name: 'Fitness Pro', category: 'fitness', template: '💪 {{name}} | Fitness\n{{bio}}\n{{links}}' },
  { id: 'bio-fit-2', name: 'Gym Life', category: 'fitness', template: '🏋 {{name}}\n{{bio}}\nNo pain, no gain\n{{links}}' },
  { id: 'bio-fit-3', name: 'Runner', category: 'fitness', template: '🏃 {{name}} | Runner\n{{bio}}\nStrava: {{links}}' },
  { id: 'bio-fit-4', name: 'Yoga', category: 'fitness', template: '🧘 {{name}}\n{{bio}}\nNamaste 🙏\n{{links}}' },
  { id: 'bio-fit-5', name: 'Coach', category: 'fitness', template: '🏆 Coach {{name}}\n{{bio}}\nTraining: {{links}}' },
  { id: 'bio-fit-6', name: 'Athlete', category: 'fitness', template: '⚡ {{name}} | Athlete\n{{bio}}\n{{links}}' },
  { id: 'bio-fit-7', name: 'Bodybuilder', category: 'fitness', template: '💪🔥 {{name}}\n{{bio}}\nTransform: {{links}}' },

  { id: 'bio-trv-1', name: 'Wanderlust', category: 'travel', template: '✈ {{name}} | Traveler\n{{bio}}\n🌍 {{links}}' },
  { id: 'bio-trv-2', name: 'Globe Trotter', category: 'travel', template: '🌏 {{name}}\n{{bio}}\nAdventures: {{links}}' },
  { id: 'bio-trv-3', name: 'Backpacker', category: 'travel', template: '🎒 {{name}}\n{{bio}}\nNext stop: Everywhere\n{{links}}' },
  { id: 'bio-trv-4', name: 'Road Trip', category: 'travel', template: '🚗 {{name}}\n{{bio}}\nOn the road again\n{{links}}' },
  { id: 'bio-trv-5', name: 'Explorer', category: 'travel', template: '🧭 {{name}} | Explorer\n{{bio}}\n{{links}}' },
  { id: 'bio-trv-6', name: 'Beach Lover', category: 'travel', template: '🏖 {{name}}\n{{bio}}\nSalt life 🌊\n{{links}}' },
  { id: 'bio-trv-7', name: 'Mountain', category: 'travel', template: '🏔 {{name}}\n{{bio}}\nPeak performance\n{{links}}' },

  { id: 'bio-food-1', name: 'Foodie', category: 'food', template: '🍽 {{name}} | Foodie\n{{bio}}\nRecipes: {{links}}' },
  { id: 'bio-food-2', name: 'Chef', category: 'food', template: '👨‍🍳 Chef {{name}}\n{{bio}}\nMenu: {{links}}' },
  { id: 'bio-food-3', name: 'Baking', category: 'food', template: '🧁 {{name}} | Baker\n{{bio}}\n{{links}}' },
  { id: 'bio-food-4', name: 'Coffee Addict', category: 'food', template: '☕ {{name}}\n{{bio}}\nBut first, coffee\n{{links}}' },
  { id: 'bio-food-5', name: 'Vegan', category: 'food', template: '🌱 {{name}} | Plant-based\n{{bio}}\n{{links}}' },
  { id: 'bio-food-6', name: 'Food Blog', category: 'food', template: '📝 {{name}} | Food Blogger\n{{bio}}\nBlog: {{links}}' },
  { id: 'bio-food-7', name: 'Sushi Lover', category: 'food', template: '🍣 {{name}}\n{{bio}}\nSushi is life\n{{links}}' },
];

export const landingPageTemplates: LandingPageTemplate[] = [
  { id: 'lp-mod-1', name: 'Modern Clean', category: 'modern', style: 'modern-clean', preview: 'Clean modern layout with subtle animations' },
  { id: 'lp-mod-2', name: 'Modern Bold', category: 'modern', style: 'modern-bold', preview: 'Bold typography with modern feel' },
  { id: 'lp-mod-3', name: 'Modern Card', category: 'modern', style: 'modern-card', preview: 'Card-based modern design' },
  { id: 'lp-mod-4', name: 'Modern Split', category: 'modern', style: 'modern-split', preview: 'Split layout with modern aesthetics' },
  { id: 'lp-mod-5', name: 'Modern Float', category: 'modern', style: 'modern-float', preview: 'Floating elements modern style' },
  { id: 'lp-grad-1', name: 'Sunset Gradient', category: 'gradient', style: 'gradient-sunset', preview: 'Warm sunset color gradient' },
  { id: 'lp-grad-2', name: 'Ocean Gradient', category: 'gradient', style: 'gradient-ocean', preview: 'Cool ocean blue gradient' },
  { id: 'lp-grad-3', name: 'Aurora Gradient', category: 'gradient', style: 'gradient-aurora', preview: 'Northern lights gradient' },
  { id: 'lp-grad-4', name: 'Berry Gradient', category: 'gradient', style: 'gradient-berry', preview: 'Purple berry gradient tones' },
  { id: 'lp-grad-5', name: 'Forest Gradient', category: 'gradient', style: 'gradient-forest', preview: 'Green forest gradient' },
  { id: 'lp-glass-1', name: 'Glass Card', category: 'glass', style: 'glass-card', preview: 'Glassmorphism card effect' },
  { id: 'lp-glass-2', name: 'Frosted Glass', category: 'glass', style: 'glass-frosted', preview: 'Frosted glass with blur' },
  { id: 'lp-glass-3', name: 'Glass Panel', category: 'glass', style: 'glass-panel', preview: 'Glass panel overlay design' },
  { id: 'lp-glass-4', name: 'Crystal Glass', category: 'glass', style: 'glass-crystal', preview: 'Crystal clear glass effect' },
  { id: 'lp-glass-5', name: 'Glass Morphism', category: 'glass', style: 'glass-morphism', preview: 'Full glassmorphism design' },
  { id: 'lp-dark-1', name: 'Dark Mode', category: 'dark', style: 'dark-mode', preview: 'Elegant dark mode design' },
  { id: 'lp-dark-2', name: 'Midnight', category: 'dark', style: 'dark-midnight', preview: 'Deep midnight dark theme' },
  { id: 'lp-dark-3', name: 'Charcoal', category: 'dark', style: 'dark-charcoal', preview: 'Charcoal dark design' },
  { id: 'lp-dark-4', name: 'Dark Slate', category: 'dark', style: 'dark-slate', preview: 'Slate dark professional' },
  { id: 'lp-dark-5', name: 'Obsidian', category: 'dark', style: 'dark-obsidian', preview: 'Deep obsidian black' },
  { id: 'lp-neon-1', name: 'Neon Pink', category: 'neon', style: 'neon-pink', preview: 'Vibrant neon pink glow' },
  { id: 'lp-neon-2', name: 'Neon Blue', category: 'neon', style: 'neon-blue', preview: 'Electric neon blue' },
  { id: 'lp-neon-3', name: 'Neon Green', category: 'neon', style: 'neon-green', preview: 'Matrix green neon' },
  { id: 'lp-neon-4', name: 'Neon Purple', category: 'neon', style: 'neon-purple', preview: 'Cyberpunk neon purple' },
  { id: 'lp-neon-5', name: 'Neon Multi', category: 'neon', style: 'neon-multi', preview: 'Multi-color neon' },
  { id: 'lp-min-1', name: 'Minimal White', category: 'minimal', style: 'minimal-white', preview: 'Clean minimal white design' },
  { id: 'lp-min-2', name: 'Minimal Black', category: 'minimal', style: 'minimal-black', preview: 'Minimal dark design' },
  { id: 'lp-min-3', name: 'Minimal Mono', category: 'minimal', style: 'minimal-mono', preview: 'Monochrome minimal' },
  { id: 'lp-min-4', name: 'Minimal Line', category: 'minimal', style: 'minimal-line', preview: 'Line-art minimal style' },
  { id: 'lp-min-5', name: 'Minimal Soft', category: 'minimal', style: 'minimal-soft', preview: 'Soft tones minimal' },
  { id: 'lp-ret-1', name: 'Retro Wave', category: 'retro', style: 'retro-wave', preview: 'Synthwave retro design' },
  { id: 'lp-ret-2', name: 'Retro 80s', category: 'retro', style: 'retro-80s', preview: '80s nostalgia style' },
  { id: 'lp-ret-3', name: 'Retro Pixel', category: 'retro', style: 'retro-pixel', preview: 'Pixel art retro feel' },
  { id: 'lp-ret-4', name: 'Retro Neon', category: 'retro', style: 'retro-neon', preview: 'Retro with neon accents' },
  { id: 'lp-ret-5', name: 'Retro VHS', category: 'retro', style: 'retro-vhs', preview: 'VHS aesthetic retro' },
  { id: 'lp-ele-1', name: 'Elegant Gold', category: 'elegant', style: 'elegant-gold', preview: 'Luxurious gold accents' },
  { id: 'lp-ele-2', name: 'Elegant Rose', category: 'elegant', style: 'elegant-rose', preview: 'Rose gold elegant style' },
  { id: 'lp-ele-3', name: 'Elegant Marble', category: 'elegant', style: 'elegant-marble', preview: 'Marble texture elegance' },
  { id: 'lp-ele-4', name: 'Elegant Script', category: 'elegant', style: 'elegant-script', preview: 'Script typography elegance' },
  { id: 'lp-ele-5', name: 'Elegant Pearl', category: 'elegant', style: 'elegant-pearl', preview: 'Pearl white elegant' },
  { id: 'lp-cre-1', name: 'Creative Splash', category: 'creative', style: 'creative-splash', preview: 'Colorful creative splash' },
  { id: 'lp-cre-2', name: 'Creative Geo', category: 'creative', style: 'creative-geo', preview: 'Geometric creative design' },
  { id: 'lp-cre-3', name: 'Creative Wave', category: 'creative', style: 'creative-wave', preview: 'Wave pattern creative' },
  { id: 'lp-cre-4', name: 'Creative Dots', category: 'creative', style: 'creative-dots', preview: 'Dot pattern creative style' },
  { id: 'lp-cre-5', name: 'Creative Abstract', category: 'creative', style: 'creative-abstract', preview: 'Abstract art creative' },
  { id: 'lp-port-1', name: 'Portfolio Clean', category: 'portfolio', style: 'portfolio-clean', preview: 'Clean portfolio layout' },
  { id: 'lp-port-2', name: 'Portfolio Grid', category: 'portfolio', style: 'portfolio-grid', preview: 'Grid-based portfolio' },
  { id: 'lp-port-3', name: 'Portfolio Sidebar', category: 'portfolio', style: 'portfolio-sidebar', preview: 'Sidebar portfolio layout' },
  { id: 'lp-port-4', name: 'Portfolio Card', category: 'portfolio', style: 'portfolio-card', preview: 'Card-style portfolio' },
  { id: 'lp-port-5', name: 'Portfolio Hero', category: 'portfolio', style: 'portfolio-hero', preview: 'Hero section portfolio' },
];

interface LandingPageData {
  name: string;
  title: string;
  bio: string;
  links: { label: string; url: string }[];
  avatar?: string;
  theme?: string;
  email?: string;
  phone?: string;
  location?: string;
  skills?: string[];
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function generateLinksHtml(links: { label: string; url: string }[], btnStyle: string): string {
  return links.map(l => `<a href="${escapeHtml(l.url)}" target="_blank" rel="noopener" style="${btnStyle}">${escapeHtml(l.label)}</a>`).join('\n        ');
}

function avatarHtml(avatar: string | undefined, size: string, borderStyle: string): string {
  if (!avatar) return `<div style="width:${size};height:${size};border-radius:50%;background:linear-gradient(135deg,#667eea,#764ba2);margin:0 auto 20px;display:flex;align-items:center;justify-content:center;font-size:48px;color:#fff;${borderStyle}">?</div>`;
  return `<img src="${escapeHtml(avatar)}" alt="Avatar" style="width:${size};height:${size};border-radius:50%;object-fit:cover;margin:0 auto 20px;display:block;${borderStyle}" />`;
}

function basePage(title: string, bodyContent: string, font: string, extraHead?: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=${font.replace(/ /g, '+')}&display=swap" rel="stylesheet">
  ${extraHead || ''}
</head>
<body>
${bodyContent}
</body>
</html>`;
}

const styleGenerators: Record<string, (template: LandingPageTemplate, data: LandingPageData) => string> = {
  'modern-clean': (_t, d) => {
    const btnStyle = 'display:block;padding:14px 24px;margin:8px 0;background:#4F46E5;color:#fff;text-decoration:none;border-radius:12px;text-align:center;font-weight:600;transition:transform 0.2s,box-shadow 0.2s;';
    return basePage(d.name, `
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:'Inter',sans-serif; min-height:100vh; background:linear-gradient(135deg,#f5f7fa 0%,#c3cfe2 100%); display:flex; align-items:center; justify-content:center; padding:20px; }
  .container { max-width:420px; width:100%; background:#fff; border-radius:24px; padding:40px 32px; box-shadow:0 20px 60px rgba(0,0,0,0.1); text-align:center; animation:slideUp 0.6s ease; }
  @keyframes slideUp { from { opacity:0; transform:translateY(30px); } to { opacity:1; transform:translateY(0); } }
  h1 { font-size:28px; color:#1a1a2e; margin:12px 0 4px; }
  .title { color:#4F46E5; font-size:14px; font-weight:600; text-transform:uppercase; letter-spacing:2px; }
  .bio { color:#64748b; font-size:15px; line-height:1.6; margin:16px 0 24px; }
  a:hover { transform:translateY(-2px); box-shadow:0 4px 12px rgba(79,70,229,0.4); }
</style>
<div class="container">
  ${avatarHtml(d.avatar, '100px', 'border:3px solid #4F46E5;')}
  <h1>${escapeHtml(d.name)}</h1>
  <p class="title">${escapeHtml(d.title)}</p>
  <p class="bio">${escapeHtml(d.bio)}</p>
  <div class="links">${generateLinksHtml(d.links, btnStyle)}</div>
</div>`, 'Inter:wght@400;600;700');
  },

  'gradient-sunset': (_t, d) => {
    const btnStyle = 'display:block;padding:14px 24px;margin:8px 0;background:rgba(255,255,255,0.2);backdrop-filter:blur(10px);color:#fff;text-decoration:none;border-radius:50px;text-align:center;font-weight:600;border:1px solid rgba(255,255,255,0.3);';
    return basePage(d.name, `
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:'Poppins',sans-serif; min-height:100vh; background:linear-gradient(135deg,#ff9a9e 0%,#fad0c4 25%,#ffecd2 50%,#fcb69f 75%,#ff9a9e 100%); background-size:400% 400%; animation:gradientShift 8s ease infinite; display:flex; align-items:center; justify-content:center; padding:20px; }
  @keyframes gradientShift { 0%,100% { background-position:0% 50%; } 50% { background-position:100% 50%; } }
  .container { max-width:420px; width:100%; text-align:center; animation:fadeIn 0.8s ease; }
  @keyframes fadeIn { from { opacity:0; transform:scale(0.95); } to { opacity:1; transform:scale(1); } }
  h1 { font-size:32px; color:#fff; text-shadow:0 2px 10px rgba(0,0,0,0.2); margin:12px 0 4px; }
  .title { color:rgba(255,255,255,0.9); font-size:16px; }
  .bio { color:rgba(255,255,255,0.85); font-size:15px; line-height:1.6; margin:16px 0 28px; }
  a:hover { background:rgba(255,255,255,0.35); }
</style>
<div class="container">
  ${avatarHtml(d.avatar, '110px', 'border:4px solid rgba(255,255,255,0.6);box-shadow:0 8px 30px rgba(0,0,0,0.15);')}
  <h1>${escapeHtml(d.name)}</h1>
  <p class="title">${escapeHtml(d.title)}</p>
  <p class="bio">${escapeHtml(d.bio)}</p>
  <div class="links">${generateLinksHtml(d.links, btnStyle)}</div>
</div>`, 'Poppins:wght@400;600;700');
  },

  'glass-card': (_t, d) => {
    const btnStyle = 'display:block;padding:14px 24px;margin:8px 0;background:rgba(255,255,255,0.15);backdrop-filter:blur(5px);color:#fff;text-decoration:none;border-radius:16px;text-align:center;font-weight:500;border:1px solid rgba(255,255,255,0.2);';
    return basePage(d.name, `
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:'Outfit',sans-serif; min-height:100vh; background:linear-gradient(135deg,#667eea 0%,#764ba2 100%); display:flex; align-items:center; justify-content:center; padding:20px; position:relative; overflow:hidden; }
  body::before { content:''; position:absolute; width:300px; height:300px; background:rgba(255,255,255,0.1); border-radius:50%; top:-50px; right:-50px; }
  body::after { content:''; position:absolute; width:200px; height:200px; background:rgba(255,255,255,0.08); border-radius:50%; bottom:-30px; left:-30px; }
  .container { max-width:420px; width:100%; background:rgba(255,255,255,0.1); backdrop-filter:blur(20px); border:1px solid rgba(255,255,255,0.2); border-radius:28px; padding:44px 32px; text-align:center; position:relative; z-index:1; animation:glassIn 0.7s ease; }
  @keyframes glassIn { from { opacity:0; backdrop-filter:blur(0); } to { opacity:1; backdrop-filter:blur(20px); } }
  h1 { font-size:28px; color:#fff; margin:12px 0 4px; }
  .title { color:rgba(255,255,255,0.8); font-size:14px; letter-spacing:1px; }
  .bio { color:rgba(255,255,255,0.75); font-size:15px; line-height:1.6; margin:16px 0 28px; }
  a:hover { background:rgba(255,255,255,0.25); }
</style>
<div class="container">
  ${avatarHtml(d.avatar, '100px', 'border:3px solid rgba(255,255,255,0.4);')}
  <h1>${escapeHtml(d.name)}</h1>
  <p class="title">${escapeHtml(d.title)}</p>
  <p class="bio">${escapeHtml(d.bio)}</p>
  <div class="links">${generateLinksHtml(d.links, btnStyle)}</div>
</div>`, 'Outfit:wght@400;500;600;700');
  },

  'dark-mode': (_t, d) => {
    const btnStyle = 'display:block;padding:14px 24px;margin:8px 0;background:#1e1e2e;color:#cdd6f4;text-decoration:none;border-radius:12px;text-align:center;font-weight:500;border:1px solid #313244;transition:all 0.2s;';
    return basePage(d.name, `
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:'Space Grotesk',sans-serif; min-height:100vh; background:#0a0a0f; display:flex; align-items:center; justify-content:center; padding:20px; }
  .container { max-width:420px; width:100%; background:#11111b; border:1px solid #1e1e2e; border-radius:20px; padding:40px 32px; text-align:center; animation:darkFade 0.6s ease; }
  @keyframes darkFade { from { opacity:0; } to { opacity:1; } }
  h1 { font-size:28px; color:#cdd6f4; margin:12px 0 4px; }
  .title { color:#89b4fa; font-size:13px; text-transform:uppercase; letter-spacing:3px; }
  .bio { color:#6c7086; font-size:15px; line-height:1.6; margin:16px 0 28px; }
  a:hover { background:#313244; border-color:#89b4fa; color:#89b4fa; }
</style>
<div class="container">
  ${avatarHtml(d.avatar, '100px', 'border:3px solid #313244;')}
  <h1>${escapeHtml(d.name)}</h1>
  <p class="title">${escapeHtml(d.title)}</p>
  <p class="bio">${escapeHtml(d.bio)}</p>
  <div class="links">${generateLinksHtml(d.links, btnStyle)}</div>
</div>`, 'Space+Grotesk:wght@400;500;600;700');
  },

  'neon-pink': (_t, d) => {
    const btnStyle = 'display:block;padding:14px 24px;margin:10px 0;background:transparent;color:#ff2d95;text-decoration:none;border-radius:8px;text-align:center;font-weight:600;border:2px solid #ff2d95;box-shadow:0 0 10px rgba(255,45,149,0.3),inset 0 0 10px rgba(255,45,149,0.1);transition:all 0.3s;';
    return basePage(d.name, `
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:'Rajdhani',sans-serif; min-height:100vh; background:#0a0a0a; display:flex; align-items:center; justify-content:center; padding:20px; }
  .container { max-width:420px; width:100%; text-align:center; animation:neonPulse 0.8s ease; }
  @keyframes neonPulse { from { opacity:0; filter:blur(5px); } to { opacity:1; filter:blur(0); } }
  @keyframes glow { 0%,100% { text-shadow:0 0 10px #ff2d95,0 0 20px #ff2d95,0 0 40px #ff2d95; } 50% { text-shadow:0 0 5px #ff2d95,0 0 10px #ff2d95,0 0 20px #ff2d95; } }
  h1 { font-size:36px; color:#ff2d95; animation:glow 2s ease-in-out infinite; margin:12px 0 4px; }
  .title { color:#ff69b4; font-size:14px; letter-spacing:4px; text-transform:uppercase; }
  .bio { color:#888; font-size:15px; line-height:1.6; margin:16px 0 28px; }
  a:hover { background:rgba(255,45,149,0.15); box-shadow:0 0 20px rgba(255,45,149,0.5),inset 0 0 20px rgba(255,45,149,0.2); }
</style>
<div class="container">
  ${avatarHtml(d.avatar, '100px', 'border:3px solid #ff2d95;box-shadow:0 0 20px rgba(255,45,149,0.4);')}
  <h1>${escapeHtml(d.name)}</h1>
  <p class="title">${escapeHtml(d.title)}</p>
  <p class="bio">${escapeHtml(d.bio)}</p>
  <div class="links">${generateLinksHtml(d.links, btnStyle)}</div>
</div>`, 'Rajdhani:wght@400;600;700');
  },

  'minimal-white': (_t, d) => {
    const btnStyle = 'display:block;padding:14px 24px;margin:8px 0;background:#f8f9fa;color:#333;text-decoration:none;border-radius:8px;text-align:center;font-weight:500;transition:background 0.2s;';
    return basePage(d.name, `
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:'DM Sans',sans-serif; min-height:100vh; background:#fff; display:flex; align-items:center; justify-content:center; padding:20px; }
  .container { max-width:380px; width:100%; text-align:center; animation:minFade 0.5s ease; }
  @keyframes minFade { from { opacity:0; } to { opacity:1; } }
  h1 { font-size:24px; color:#111; margin:16px 0 4px; font-weight:700; }
  .title { color:#999; font-size:13px; }
  .bio { color:#666; font-size:14px; line-height:1.7; margin:20px 0 28px; }
  .divider { width:40px; height:2px; background:#111; margin:0 auto 24px; }
  a:hover { background:#eee; }
</style>
<div class="container">
  ${avatarHtml(d.avatar, '80px', 'border:2px solid #eee;')}
  <h1>${escapeHtml(d.name)}</h1>
  <p class="title">${escapeHtml(d.title)}</p>
  <div class="divider"></div>
  <p class="bio">${escapeHtml(d.bio)}</p>
  <div class="links">${generateLinksHtml(d.links, btnStyle)}</div>
</div>`, 'DM+Sans:wght@400;500;700');
  },

  'retro-wave': (_t, d) => {
    const btnStyle = 'display:block;padding:14px 24px;margin:10px 0;background:linear-gradient(90deg,#ff006e,#8338ec);color:#fff;text-decoration:none;border-radius:4px;text-align:center;font-weight:700;text-transform:uppercase;letter-spacing:2px;font-size:13px;';
    return basePage(d.name, `
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:'Press Start 2P',cursive; min-height:100vh; background:linear-gradient(180deg,#0a0a2e 0%,#1a0a3e 50%,#2a0a4e 100%); display:flex; align-items:center; justify-content:center; padding:20px; position:relative; overflow:hidden; }
  body::after { content:''; position:absolute; bottom:0; left:0; right:0; height:200px; background:linear-gradient(0deg,#ff006e33,transparent); }
  .container { max-width:420px; width:100%; text-align:center; position:relative; z-index:1; animation:retroIn 0.8s ease; }
  @keyframes retroIn { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
  h1 { font-size:20px; color:#ff006e; text-shadow:0 0 10px #ff006e; margin:16px 0 8px; }
  .title { color:#00f5ff; font-size:8px; letter-spacing:3px; }
  .bio { color:#b8b8d0; font-family:'DM Sans',sans-serif; font-size:14px; line-height:1.6; margin:20px 0 28px; }
  .grid-line { width:100%; height:1px; background:linear-gradient(90deg,transparent,#ff006e44,transparent); margin:20px 0; }
  a:hover { opacity:0.85; transform:scale(1.02); }
</style>
<div class="container">
  ${avatarHtml(d.avatar, '100px', 'border:3px solid #ff006e;box-shadow:0 0 20px rgba(255,0,110,0.4);')}
  <h1>${escapeHtml(d.name)}</h1>
  <p class="title">${escapeHtml(d.title)}</p>
  <div class="grid-line"></div>
  <p class="bio">${escapeHtml(d.bio)}</p>
  <div class="links">${generateLinksHtml(d.links, btnStyle)}</div>
</div>`, 'Press+Start+2P&family=DM+Sans:wght@400;500');
  },

  'elegant-gold': (_t, d) => {
    const btnStyle = 'display:block;padding:14px 24px;margin:8px 0;background:transparent;color:#d4af37;text-decoration:none;border-radius:0;text-align:center;font-weight:400;border:1px solid #d4af37;letter-spacing:2px;font-size:13px;text-transform:uppercase;transition:all 0.3s;';
    return basePage(d.name, `
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:'Cormorant Garamond',serif; min-height:100vh; background:#0d0d0d; display:flex; align-items:center; justify-content:center; padding:20px; }
  .container { max-width:420px; width:100%; text-align:center; border:1px solid #d4af3744; padding:48px 36px; animation:elegantFade 1s ease; }
  @keyframes elegantFade { from { opacity:0; border-color:transparent; } to { opacity:1; border-color:#d4af3744; } }
  .ornament { color:#d4af37; font-size:24px; margin-bottom:20px; }
  h1 { font-size:36px; color:#d4af37; font-weight:300; letter-spacing:4px; margin:12px 0 4px; }
  .title { color:#d4af3799; font-size:14px; letter-spacing:6px; text-transform:uppercase; font-weight:300; }
  .bio { color:#888; font-size:16px; line-height:1.8; margin:24px 0 32px; font-style:italic; }
  a:hover { background:#d4af37; color:#0d0d0d; }
</style>
<div class="container">
  <div class="ornament">&#10022;</div>
  ${avatarHtml(d.avatar, '100px', 'border:2px solid #d4af37;')}
  <h1>${escapeHtml(d.name)}</h1>
  <p class="title">${escapeHtml(d.title)}</p>
  <p class="bio">${escapeHtml(d.bio)}</p>
  <div class="links">${generateLinksHtml(d.links, btnStyle)}</div>
</div>`, 'Cormorant+Garamond:ital,wght@0,300;0,400;1,400');
  },

  'creative-splash': (_t, d) => {
    const btnStyle = 'display:block;padding:14px 24px;margin:8px 0;background:#fff;color:#333;text-decoration:none;border-radius:50px;text-align:center;font-weight:600;box-shadow:0 4px 15px rgba(0,0,0,0.1);transition:transform 0.2s;';
    return basePage(d.name, `
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:'Nunito',sans-serif; min-height:100vh; background:#fff; display:flex; align-items:center; justify-content:center; padding:20px; position:relative; overflow:hidden; }
  .blob1 { position:absolute; width:400px; height:400px; background:linear-gradient(135deg,#ff6b6b,#feca57); border-radius:50%; top:-100px; right:-100px; opacity:0.6; animation:blobFloat 6s ease-in-out infinite; }
  .blob2 { position:absolute; width:300px; height:300px; background:linear-gradient(135deg,#48dbfb,#ff9ff3); border-radius:50%; bottom:-80px; left:-80px; opacity:0.5; animation:blobFloat 8s ease-in-out infinite reverse; }
  @keyframes blobFloat { 0%,100% { transform:translate(0,0) scale(1); } 50% { transform:translate(20px,-20px) scale(1.05); } }
  .container { max-width:420px; width:100%; text-align:center; position:relative; z-index:1; animation:popIn 0.6s cubic-bezier(0.175,0.885,0.32,1.275); }
  @keyframes popIn { from { opacity:0; transform:scale(0.8); } to { opacity:1; transform:scale(1); } }
  h1 { font-size:32px; color:#2d3436; margin:12px 0 4px; }
  .title { color:#6c5ce7; font-size:14px; font-weight:700; }
  .bio { color:#636e72; font-size:15px; line-height:1.6; margin:16px 0 28px; }
  a:hover { transform:translateY(-2px); box-shadow:0 6px 20px rgba(0,0,0,0.15); }
</style>
<div class="blob1"></div>
<div class="blob2"></div>
<div class="container">
  ${avatarHtml(d.avatar, '110px', 'border:4px solid #fff;box-shadow:0 8px 30px rgba(0,0,0,0.1);')}
  <h1>${escapeHtml(d.name)}</h1>
  <p class="title">${escapeHtml(d.title)}</p>
  <p class="bio">${escapeHtml(d.bio)}</p>
  <div class="links">${generateLinksHtml(d.links, btnStyle)}</div>
</div>`, 'Nunito:wght@400;600;700;800');
  },

  'portfolio-clean': (_t, d) => {
    const btnStyle = 'display:inline-block;padding:12px 20px;margin:6px;background:#2d3436;color:#fff;text-decoration:none;border-radius:8px;text-align:center;font-weight:500;font-size:13px;transition:background 0.2s;';
    return basePage(d.name, `
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:'Sora',sans-serif; min-height:100vh; background:#fafafa; display:flex; align-items:center; justify-content:center; padding:20px; }
  .container { max-width:600px; width:100%; animation:portFade 0.6s ease; }
  @keyframes portFade { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
  .header { display:flex; align-items:center; gap:24px; margin-bottom:32px; }
  .header-text { text-align:left; }
  h1 { font-size:28px; color:#2d3436; }
  .title { color:#6c5ce7; font-size:13px; font-weight:600; text-transform:uppercase; letter-spacing:2px; margin-top:4px; }
  .bio { color:#636e72; font-size:15px; line-height:1.7; margin-bottom:28px; padding:20px 0; border-top:1px solid #eee; border-bottom:1px solid #eee; }
  .links { text-align:center; }
  a:hover { background:#6c5ce7; }
</style>
<div class="container">
  <div class="header">
    ${d.avatar ? `<img src="${escapeHtml(d.avatar)}" alt="Avatar" style="width:80px;height:80px;border-radius:16px;object-fit:cover;" />` : `<div style="width:80px;height:80px;border-radius:16px;background:linear-gradient(135deg,#6c5ce7,#a29bfe);display:flex;align-items:center;justify-content:center;font-size:32px;color:#fff;">?</div>`}
    <div class="header-text">
      <h1>${escapeHtml(d.name)}</h1>
      <p class="title">${escapeHtml(d.title)}</p>
    </div>
  </div>
  <p class="bio">${escapeHtml(d.bio)}</p>
  <div class="links">${generateLinksHtml(d.links, btnStyle)}</div>
</div>`, 'Sora:wght@400;500;600;700');
  },
};

const defaultStyles = ['modern-clean', 'gradient-sunset', 'glass-card', 'dark-mode', 'neon-pink', 'minimal-white', 'retro-wave', 'elegant-gold', 'creative-splash', 'portfolio-clean'];

function getStyleKey(style: string): string {
  if (styleGenerators[style]) return style;
  for (const key of defaultStyles) {
    if (style.startsWith(key.split('-')[0])) return key;
  }
  return 'modern-clean';
}

export function generateLandingPageHTML(
  template: LandingPageTemplate,
  data: LandingPageData
): string {
  const key = getStyleKey(template.style);
  const generator = styleGenerators[key] || styleGenerators['modern-clean'];
  return generator(template, data);
}
