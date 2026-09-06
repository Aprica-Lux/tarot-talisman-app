import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AuraBackdrop } from '@/components/AuraBackdrop';
import { fontFamilies, palette, radii, shadow, spacing } from '@/constants/design';
import type { ThemeDefinition } from '@/types';

export function ThemeOptionCard({
  theme,
  selected,
  onPress,
}: {
  theme: ThemeDefinition;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${theme.nameKr} 테마`}
      onPress={onPress}
      style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
    >
      <LinearGradient
        colors={[theme.colors.backgroundTop, theme.colors.backgroundBottom]}
        style={[styles.card, selected && styles.selected]}
      >
        <AuraBackdrop primary={theme.colors.auraPrimary} secondary={theme.colors.auraSecondary} animated={false} compact />
        {selected ? (
          <View style={styles.check}>
            <Ionicons name="checkmark" size={16} color={palette.white} />
          </View>
        ) : null}
        <View style={styles.copy}>
          <Text style={[styles.title, { color: theme.colors.text }]}>{theme.nameKr}</Text>
          <Text style={[styles.subtitle, { color: theme.colors.text }]}>{theme.subtitle}</Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: { pointerEvents: 'box-only', width: '48%', minHeight: 176 },
  pressed: { opacity: 0.86, transform: [{ scale: 0.99 }] },
  card: { flex: 1, borderWidth: 1, borderColor: 'rgba(183,131,63,0.45)', borderRadius: radii.md, overflow: 'hidden', justifyContent: 'flex-end', padding: spacing.md, ...shadow },
  selected: { borderColor: palette.gold, borderWidth: 2 },
  copy: { zIndex: 2 },
  title: { fontFamily: fontFamilies.serifBold, fontSize: 20, marginBottom: spacing.xs },
  subtitle: { fontFamily: fontFamilies.serif, fontSize: 12, opacity: 0.84, lineHeight: 18 },
  check: { position: 'absolute', right: 10, top: 10, zIndex: 3, width: 25, height: 25, borderRadius: 13, backgroundColor: palette.gold, alignItems: 'center', justifyContent: 'center' },
});
