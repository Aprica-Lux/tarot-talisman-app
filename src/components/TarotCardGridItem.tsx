import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { fontFamilies, palette, radii, spacing } from '@/constants/design';
import type { TarotCardWithAsset } from '@/types';

export function TarotCardGridItem({ card, selected, onPress }: { card: TarotCardWithAsset; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${card.number}번 ${card.nameKr}`}
      onPress={onPress}
      style={({ pressed }) => [styles.wrap, selected && styles.selected, pressed && styles.pressed]}
    >
      <View style={styles.imageFrame}>
        <Image source={card.image} style={styles.image} resizeMode="contain" />
      </View>
      <Text style={styles.name} numberOfLines={1}>{card.nameKr}</Text>
      {selected ? (
        <View style={styles.check}>
          <Ionicons name="checkmark" size={14} color={palette.white} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { pointerEvents: 'box-only', width: '31.4%', borderRadius: radii.sm, padding: spacing.xs, borderWidth: 1, borderColor: 'transparent', backgroundColor: 'rgba(255,253,248,0.72)' },
  selected: { borderColor: palette.gold, backgroundColor: '#FFF4D6' },
  pressed: { opacity: 0.8 },
  imageFrame: { width: '100%', aspectRatio: 2 / 3, overflow: 'hidden' },
  image: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, width: '100%', height: '100%' },
  name: { fontFamily: fontFamilies.serif, color: palette.ink, textAlign: 'center', fontSize: 11, marginTop: 4 },
  check: { position: 'absolute', right: 6, top: 6, width: 22, height: 22, borderRadius: 11, backgroundColor: palette.gold, alignItems: 'center', justifyContent: 'center' },
});
