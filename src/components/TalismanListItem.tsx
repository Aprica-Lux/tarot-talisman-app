import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { StatusChip } from '@/components/StatusChip';
import { fontFamilies, palette, radii, spacing } from '@/constants/design';
import type { TalismanRecord } from '@/utils/serialization';

export function TalismanListItem({ talisman, fallbackImage, onPress }: { talisman: TalismanRecord; fallbackImage: any; onPress: () => void }) {
  const [useFallback, setUseFallback] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${talisman.displayDate}에 만든 부적 상세 보기`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Image
        source={!useFallback && talisman.imageUri ? { uri: talisman.imageUri } : fallbackImage}
        style={styles.thumb}
        resizeMode={useFallback ? 'contain' : 'cover'}
        onError={() => setUseFallback(true)}
      />
      <View style={styles.copy}>
        <Text numberOfLines={2} style={styles.affirmation}>{talisman.affirmationText}</Text>
        <View style={styles.meta}>
          <Text style={styles.date}>{talisman.displayDate}</Text>
          <StatusChip status={talisman.status} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md, padding: spacing.sm, borderWidth: 1, borderColor: 'rgba(221,191,139,0.72)', borderRadius: radii.md, backgroundColor: palette.surface },
  pressed: { opacity: 0.8 },
  thumb: { width: 78, height: 112, borderRadius: radii.sm, backgroundColor: '#F3E6CF' },
  copy: { flex: 1, justifyContent: 'space-between', paddingVertical: spacing.xs },
  affirmation: { color: palette.ink, fontFamily: fontFamilies.serifMedium, fontSize: 15, lineHeight: 24 },
  meta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  date: { color: palette.muted, fontFamily: fontFamilies.ui, fontSize: 11 },
});
