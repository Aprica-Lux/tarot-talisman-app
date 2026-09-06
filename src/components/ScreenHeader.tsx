import { StyleSheet, Text, View } from 'react-native';

import { BackButton } from '@/components/BackButton';
import { fontFamilies, palette, spacing, tightTracking } from '@/constants/design';

export function ScreenHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.wrap}>
      <BackButton style={styles.back} />
      <View pointerEvents="none" style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingTop: spacing.xs, paddingBottom: spacing.lg },
  back: { position: 'absolute', left: -6, top: 0 },
  copy: { alignSelf: 'stretch', alignItems: 'center' },
  title: { color: palette.ink, fontFamily: fontFamilies.serifBold, fontSize: 25, letterSpacing: tightTracking(25), textAlign: 'center', paddingHorizontal: 36 },
  subtitle: { color: palette.muted, fontFamily: fontFamilies.serif, fontSize: 13, lineHeight: 20, marginTop: spacing.sm, textAlign: 'center' },
});
