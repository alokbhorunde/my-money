// Theme tokens for MyMoney - Apple Liquid Glass + Warm Cream
export const COLORS = {
  bg: '#4A4946',
  bgDeep: '#3F3E3B',
  surface: '#3F3E3B',
  cream: '#EFE8A5',
  green: '#7BE089',
  red: '#FF8B6E',
  divider: '#A6A180',
  overlay: 'rgba(0,0,0,0.55)',
  text: '#F9F9F8',
  textMuted: '#C9C5A8',
  textDim: '#A6A180',
  glassBorder: 'rgba(239, 232, 165, 0.18)',
  glassFill: 'rgba(63, 62, 59, 0.45)',
  glassFillStrong: 'rgba(74, 73, 70, 0.75)',
  keyBg: 'rgba(255, 255, 255, 0.06)',
  keyAction: 'rgba(239, 232, 165, 0.18)',
};

export const RADIUS = { sm: 10, md: 16, lg: 24, xl: 32, pill: 9999 };
export const SPACE = { xs: 8, sm: 12, md: 16, lg: 20, xl: 24, xxl: 32, xxxl: 40 };

export const GRADIENT_BG: [string, string, ...string[]] = ['#5C4A40', '#4A4946', '#3F3E3B'];
export const GRADIENT_HERO: [string, string, ...string[]] = ['#6E5A4A', '#4A4946'];
export const GRADIENT_FAB: [string, string, ...string[]] = ['#F5EEB0', '#D8CE7A'];

export const FONT = {
  body: { fontWeight: '400' as const },
  semibold: { fontWeight: '600' as const },
  bold: { fontWeight: '700' as const },
};
