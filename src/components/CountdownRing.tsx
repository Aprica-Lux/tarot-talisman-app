import { StyleSheet, Text, View } from 'react-native';

import { fontFamilies, palette } from '@/constants/design';

export function CountdownRing({ remaining, total }: { remaining: number; total: number }) {
  const progress = Math.max(0, Math.min(1, remaining / total));
  return (
    <View
      accessibilityRole="timer"
      accessibilityLabel={`남은 시간 ${remaining}초`}
      style={[styles.outer, { borderColor: progress > 0.5 ? palette.gold : palette.rose }]}
    >
      <View style={styles.inner}>
        <Text style={styles.time}>{remaining.toString().padStart(2, '0')}</Text>
        <Text style={styles.unit}>SECONDS</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { width: 126, height: 126, borderRadius: 63, borderWidth: 7, backgroundColor: 'rgba(255,255,255,0.46)', alignItems: 'center', justifyContent: 'center' },
  inner: { width: 102, height: 102, borderRadius: 51, borderWidth: 1, borderColor: 'rgba(183,131,63,0.28)', alignItems: 'center', justifyContent: 'center' },
  time: { color: palette.ink, fontFamily: fontFamilies.serifMedium, fontSize: 35, fontVariant: ['tabular-nums'] },
  unit: { color: palette.muted, fontSize: 9, letterSpacing: 1.5, marginTop: -2 },
});
