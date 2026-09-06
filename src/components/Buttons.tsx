import type { PropsWithChildren } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';

import { fontFamilies, palette, radii, shadow, spacing } from '@/constants/design';

type ButtonProps = PropsWithChildren<{
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel?: string;
  style?: ViewStyle;
}>;

export function PrimaryButton({
  children,
  onPress,
  disabled,
  loading,
  accessibilityLabel,
  style,
}: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles.primary,
        shadow,
        pressed && styles.pressed,
        (disabled || loading) && styles.disabled,
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={palette.white} /> : <Text style={styles.primaryText}>{children}</Text>}
    </Pressable>
  );
}

export function SecondaryButton({
  children,
  onPress,
  disabled,
  loading,
  accessibilityLabel,
  style,
}: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles.secondary,
        pressed && styles.pressed,
        (disabled || loading) && styles.disabled,
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={palette.ink} /> : <Text style={styles.secondaryText}>{children}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    pointerEvents: 'box-only',
    minHeight: 52,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  primary: { backgroundColor: palette.rose, borderWidth: 1, borderColor: '#A95F58' },
  secondary: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border },
  pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.45 },
  primaryText: { color: palette.white, fontFamily: fontFamilies.serifBold, fontSize: 17 },
  secondaryText: { color: palette.ink, fontFamily: fontFamilies.serifMedium, fontSize: 16 },
});
