import { forwardRef } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { AuraBackdrop } from '@/components/AuraBackdrop';
import { fontFamilies, tightTracking } from '@/constants/design';
import type { TarotCardWithAsset, ThemeDefinition } from '@/types';
import { affirmationCanvasFontSize, normalizeAffirmation } from '@/utils/affirmation';

export type TalismanCanvasProps = {
  width: number;
  theme: ThemeDefinition;
  card: TarotCardWithAsset;
  affirmationText: string;
  displayDate: string;
  animatedAura?: boolean;
};

export const TalismanCanvas = forwardRef<View, TalismanCanvasProps>(function TalismanCanvas(
  { width, theme, card, affirmationText, displayDate, animatedAura = false },
  ref,
) {
  const scale = width / 360;
  const normalizedText = normalizeAffirmation(affirmationText);
  const logicalFontSize = affirmationCanvasFontSize(normalizedText);
  const fontSize = logicalFontSize * scale;

  return (
    <View ref={ref} collapsable={false} style={{ width, height: width * (20 / 9) }}>
      <LinearGradient
        colors={[theme.colors.backgroundTop, theme.colors.backgroundBottom]}
        style={styles.canvas}
      >
        <View style={styles.aura}>
          <AuraBackdrop
            primary={theme.colors.auraPrimary}
            secondary={theme.colors.auraSecondary}
            animated={animatedAura}
          />
        </View>
        <Image source={card.image} resizeMode="contain" style={styles.card} />
        <View style={styles.affirmationBox}>
          <Text
            accessibilityLabel={`소원 문구: ${affirmationText}`}
            // Native auto-fitting shrinks glyphs independently of lineHeight.
            // Keep the shared logical font size and its line spacing together.
            allowFontScaling={false}
            numberOfLines={4}
            style={[
              styles.affirmation,
              {
                color: theme.colors.text,
                fontSize,
                lineHeight: fontSize * 1.45,
                letterSpacing: tightTracking(fontSize),
              },
            ]}
          >
            {normalizedText}
          </Text>
        </View>
        <Text allowFontScaling={false} style={[styles.date, { color: theme.colors.text, fontSize: 12 * scale }]}>{displayDate}</Text>
      </LinearGradient>
    </View>
  );
});

const styles = StyleSheet.create({
  canvas: { flex: 1, overflow: 'hidden' },
  aura: { position: 'absolute', left: '5%', right: '5%', top: '16%', height: '44%' },
  card: { position: 'absolute', width: '52%', height: '40%', left: '24%', top: '19%' },
  affirmationBox: { position: 'absolute', left: '9%', right: '9%', top: '63%', height: '18%', alignItems: 'center', justifyContent: 'center' },
  affirmation: { width: '100%', textAlign: 'center', fontFamily: fontFamilies.serifMedium, includeFontPadding: false },
  date: { position: 'absolute', left: 0, right: 0, bottom: '7%', textAlign: 'center', fontFamily: fontFamilies.serif, opacity: 0.86 },
});
