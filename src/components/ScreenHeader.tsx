import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { fontFamilies, palette, spacing, tightTracking } from '@/constants/design';

export function ScreenHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="뒤로 가기"
        hitSlop={12}
        onPress={() => router.back()}
        style={styles.back}
      >
        <Ionicons name="chevron-back" size={25} color={palette.ink} />
      </Pressable>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingTop: spacing.xs, paddingBottom: spacing.lg },
  back: { position: 'absolute', left: -6, top: 0, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { color: palette.ink, fontFamily: fontFamilies.serifBold, fontSize: 25, letterSpacing: tightTracking(25), textAlign: 'center', paddingHorizontal: 36 },
  subtitle: { color: palette.muted, fontFamily: fontFamilies.serif, fontSize: 13, lineHeight: 20, marginTop: spacing.sm, textAlign: 'center' },
});
