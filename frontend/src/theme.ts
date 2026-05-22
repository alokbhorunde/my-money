export interface ThemeColors {
  bg: string;
  bgDeep: string;
  surface: string;
  primary: string; // was cream
  green: string; // accent
  red: string; // expense
  income: string;
  divider: string;
  overlay: string;
  text: string;
  textMuted: string;
  textDim: string;
  glassBorder: string;
  glassFill: string;
  glassFillStrong: string;
  keyBg: string;
  keyAction: string;
}

export const DARK_COLORS: ThemeColors = {
  bg: '#000000',
  bgDeep: '#000000',
  surface: '#1E1E1E',
  primary: '#F5F1E8',
  green: '#2F7D5A',
  red: '#D96B5F',
  income: '#4FA27D',
  divider: '#2C2C2E',
  overlay: 'rgba(0,0,0,0.7)',
  text: '#F5F1E8',
  textMuted: '#B8B2A7',
  textDim: '#737880',
  glassBorder: 'rgba(255, 255, 255, 0.08)',
  glassFill: 'rgba(30, 30, 30, 0.55)',
  glassFillStrong: 'rgba(30, 30, 30, 0.9)',
  keyBg: 'rgba(255, 255, 255, 0.04)',
  keyAction: 'rgba(255, 255, 255, 0.08)',
};

export const LIGHT_COLORS: ThemeColors = {
  bg: '#F3EDE2',
  bgDeep: '#EAE2D3',
  surface: '#FDFBF7',
  primary: '#1C1E21',
  green: '#1A5C40',
  red: '#C85A50',
  income: '#3A8B66',
  divider: '#D6CEC0',
  overlay: 'rgba(0,0,0,0.3)',
  text: '#1C1E21',
  textMuted: '#737373',
  textDim: '#A39E93',
  glassBorder: 'rgba(255, 255, 255, 0.5)',
  glassFill: 'rgba(253, 251, 247, 0.65)',
  glassFillStrong: 'rgba(253, 251, 247, 0.95)',
  keyBg: 'rgba(0, 0, 0, 0.04)',
  keyAction: 'rgba(26, 92, 64, 0.12)',
};

export const RADIUS = { sm: 8, md: 12, lg: 16, xl: 20, pill: 9999 };
export const SPACE = { xs: 8, sm: 12, md: 16, lg: 20, xl: 24, xxl: 32, xxxl: 40 };

export const GRADIENT_HERO: [string, string, ...string[]] = ['#2C2C2E', '#000000'];
export const GRADIENT_FAB: [string, string, ...string[]] = ['#3A3A3C', '#1E1E1E'];

export const FONT = {
  heading: { fontWeight: '600' as const },
  headingBold: { fontWeight: '700' as const },
  body: { fontWeight: '400' as const },
  semibold: { fontWeight: '600' as const },
  bold: { fontWeight: '700' as const },
};
