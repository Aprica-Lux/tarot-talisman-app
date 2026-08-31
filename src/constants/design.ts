import { Platform } from 'react-native';

export const palette = {
  canvas: '#FFF9EE',
  surface: '#FFFDF8',
  ink: '#4D321F',
  muted: '#8A7463',
  border: '#DDBF8B',
  gold: '#B7833F',
  rose: '#B96F66',
  success: '#72804A',
  danger: '#A85151',
  white: '#FFFFFF',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radii = {
  sm: 10,
  md: 16,
  lg: 24,
  pill: 999,
} as const;

export const fontFamilies = {
  serif: 'NotoSerifKR_400Regular',
  serifMedium: 'NotoSerifKR_500Medium',
  serifBold: 'NotoSerifKR_700Bold',
  ui: Platform.select({ ios: 'System', android: 'sans-serif', default: 'system-ui' }),
} as const;

export const tightTracking = (fontSize: number) => fontSize * -0.025;

export const shadow = Platform.select({
  web: { boxShadow: '0 7px 14px rgba(104, 73, 47, 0.15)' },
  default: {
    shadowColor: '#68492F',
    shadowOpacity: 0.15,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 7 },
    elevation: 5,
  },
})!;
