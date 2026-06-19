export interface ThemeColors {
  // Surfaces
  bg: string;
  bgDeep: string;
  surface: string;       // solid surface (light: white cards)
  surface2: string;      // inputs, pills, icon-chip wells (--surface-2)
  divider: string;
  border: string;        // hairline card border (--border)
  overlay: string;

  // Text
  text: string;          // --text
  textMuted: string;     // --text-2
  textDim: string;       // --text-3
  primary: string;       // foreground accent for titles/nav/brand (== text)

  // Accent + semantics
  accent: string;        // lime as text/stroke (--lime)
  accentFill: string;    // lime as a solid fill (--lime-solid / #cdf348)
  accentOn: string;      // dark text/glyph on top of a lime fill (--lime-on)
  limeDim: string;       // lime tint background (--lime-dim)
  green: string;         // income / positive (== accent)
  income: string;        // income / positive (== accent)
  red: string;           // expense / negative (--coral)
  coral: string;         // expense / negative (--coral)
  coralDim: string;      // (--coral-dim)
  amber: string;         // budget warning ~80%

  // Category hues (icon-chip tints + chart slices)
  catFood: string;
  catShopping: string;
  catTransport: string;
  catBills: string;
  catOther: string;

  // Ambient glow blob (top-center radial)
  glow: string;

  // Glass / card compatibility tokens (consumed across screens)
  glassBorder: string;   // == border
  glassFill: string;     // card fill (--surface)
  glassFillStrong: string;
  keyBg: string;
  keyAction: string;     // == surface2
}

export const DARK_COLORS: ThemeColors = {
  // Surfaces — near-true-black, translucent cards
  bg: '#060607',
  bgDeep: '#060607',
  surface: '#101012',
  surface2: 'rgba(255,255,255,0.05)',
  divider: 'rgba(255,255,255,0.05)',
  border: 'rgba(255,255,255,0.08)',
  overlay: 'rgba(0,0,0,0.7)',

  // Text
  text: '#F4F4F2',
  textMuted: '#86868C',
  textDim: '#56565C',
  primary: '#F4F4F2',

  // Accent + semantics
  accent: '#CDF348',
  accentFill: '#CDF348',
  accentOn: '#060607',
  limeDim: 'rgba(205,243,72,0.14)',
  green: '#CDF348',
  income: '#CDF348',
  red: '#FF7A66',
  coral: '#FF7A66',
  coralDim: 'rgba(255,122,102,0.16)',
  amber: '#F5C451',

  // Category hues
  catFood: '#FF7A66',
  catShopping: '#9B8CFF',
  catTransport: '#F5C451',
  catBills: '#62B6FF',
  catOther: '#33333A',

  glow: 'rgba(205,243,72,0.07)',

  // Glass compatibility
  glassBorder: 'rgba(255,255,255,0.08)',
  glassFill: 'rgba(255,255,255,0.035)',
  glassFillStrong: 'rgba(255,255,255,0.06)',
  keyBg: 'rgba(255,255,255,0.04)',
  keyAction: 'rgba(255,255,255,0.05)',
};

export const LIGHT_COLORS: ThemeColors = {
  // Surfaces — warm off-white, SOLID white cards
  bg: '#F4F2EF',
  bgDeep: '#F4F2EF',
  surface: '#FFFFFF',
  surface2: '#F0EEEA',
  divider: 'rgba(0,0,0,0.05)',
  border: 'rgba(0,0,0,0.06)',
  overlay: 'rgba(0,0,0,0.3)',

  // Text
  text: '#1A1A1F',
  textMuted: '#6B6B72',
  textDim: '#9A9AA0',
  primary: '#1A1A1F',

  // Accent + semantics (darkened lime for contrast on light)
  accent: '#7A9B1A',
  accentFill: '#CDF348',
  accentOn: '#1A1A1F',
  limeDim: 'rgba(122,155,26,0.12)',
  green: '#7A9B1A',
  income: '#7A9B1A',
  red: '#E0654C',
  coral: '#E0654C',
  coralDim: 'rgba(224,101,76,0.12)',
  amber: '#D9961E',

  // Category hues (darkened one step to read on white)
  catFood: '#E0654C',
  catShopping: '#7C5CE6',
  catTransport: '#D9961E',
  catBills: '#2F86D6',
  catOther: '#C9C7C2',

  glow: 'rgba(122,155,26,0.05)',

  // Glass compatibility (solid white cards + hairline border)
  glassBorder: 'rgba(0,0,0,0.06)',
  glassFill: '#FFFFFF',
  glassFillStrong: '#FFFFFF',
  keyBg: '#F0EEEA',
  keyAction: '#F0EEEA',
};

// Map a category iconKey to its hue token (icon-chip tints + chart slices)
export function categoryHue(c: ThemeColors, iconKey?: string): string {
  switch (iconKey) {
    case 'utensils':
    case 'coffee':
    case 'heart-pulse':
      return c.catFood;
    case 'shopping-bag':
    case 'shopping-cart':
    case 'gift':
      return c.catShopping;
    case 'car':
    case 'bus':
    case 'plane':
      return c.catTransport;
    case 'zap':
    case 'receipt':
    case 'wifi':
      return c.catBills;
    default:
      return c.catOther;
  }
}

export const RADIUS = { sm: 8, md: 12, chip: 13, lg: 20, card: 22, xl: 22, screen: 28, xxl: 28, pill: 9999, cta: 16 };
export const SPACE = { xs: 8, sm: 12, md: 16, lg: 22, xl: 24, xxl: 32, xxxl: 40 };

export const GRADIENT_HERO: [string, string, ...string[]] = ['#101012', '#060607'];
export const GRADIENT_FAB: [string, string, ...string[]] = ['#CDF348', '#CDF348'];

// Typography — Space Grotesk (titles/brand), Manrope (body), JetBrains Mono (numbers)
export const FONT = {
  // Space Grotesk — screen titles, card headings, brand
  heading: { fontFamily: 'SpaceGrotesk_600SemiBold' },
  headingBold: { fontFamily: 'SpaceGrotesk_700Bold' },
  // Manrope — body text, rows, labels, buttons
  body: { fontFamily: 'Manrope_400Regular' },
  medium: { fontFamily: 'Manrope_500Medium' },
  semibold: { fontFamily: 'Manrope_600SemiBold' },
  bold: { fontFamily: 'Manrope_700Bold' },
  // JetBrains Mono — ALL numbers (amounts, %, dates/times, axes)
  mono: { fontFamily: 'JetBrainsMono_500Medium', fontVariant: ['tabular-nums'] as ['tabular-nums'] },
  monoSemibold: { fontFamily: 'JetBrainsMono_600SemiBold', fontVariant: ['tabular-nums'] as ['tabular-nums'] },
  monoBold: { fontFamily: 'JetBrainsMono_700Bold', fontVariant: ['tabular-nums'] as ['tabular-nums'] },
};
