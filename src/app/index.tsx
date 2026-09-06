import { useCallback, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

import { AppScreen } from '@/components/AppScreen';
import { PrimaryButton, SecondaryButton } from '@/components/Buttons';
import { StatusChip } from '@/components/StatusChip';
import { fontFamilies, palette, radii, shadow, spacing, tightTracking } from '@/constants/design';
import { cardAssets } from '@/assets/cardAssets';
import { talismanRepository } from '@/repositories';
import type { TalismanRecord } from '@/utils/serialization';

export default function HomeScreen() {
  const [latest, setLatest] = useState<TalismanRecord | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      talismanRepository.getLatestTalisman().then((value) => {
        if (active) setLatest(value);
      }).catch(() => {
        if (active) setLatest(null);
      });
      return () => { active = false; };
    }, []),
  );

  return (
    <AppScreen contentStyle={styles.content}>
      <LinearGradient colors={['#FFFDF4', '#F9E8C9']} style={styles.hero}>
        <View style={styles.sunMark}>
          <Ionicons name="sunny-outline" size={46} color={palette.gold} />
        </View>
        <Text style={styles.brand}>TAROT{`\n`}TALISMAN</Text>
        <Text style={styles.tagline}>소원을 담아, 나만의 타로 부적을 만드세요.</Text>
      </LinearGradient>

      <View style={styles.actions}>
        <PrimaryButton onPress={() => router.push('/create/theme')}>새 부적 만들기</PrimaryButton>
        <SecondaryButton onPress={() => router.push('/archive')}>내 부적함</SecondaryButton>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>최근 부적</Text>
        {latest ? <Pressable onPress={() => router.push('/archive')} style={styles.linkButton}><Text style={styles.link}>전체 보기</Text></Pressable> : null}
      </View>

      {latest ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="최근 부적 상세 보기"
          onPress={() => router.push(`/archive/${latest.id}`)}
          style={({ pressed }) => [styles.recent, pressed && styles.pressed]}
        >
          <Image
            source={latest.imageUri ? { uri: latest.imageUri } : cardAssets[latest.cardId as keyof typeof cardAssets]}
            style={styles.recentImage}
            resizeMode="cover"
          />
          <View style={styles.recentCopy}>
            <Text style={styles.affirmation} numberOfLines={2}>{latest.affirmationText}</Text>
            <Text style={styles.date}>{latest.displayDate}</Text>
            <StatusChip status={latest.status} />
          </View>
        </Pressable>
      ) : (
        <View style={styles.empty}>
          <Ionicons name="sparkles-outline" size={26} color={palette.gold} />
          <Text style={styles.emptyTitle}>첫 마음을 담을 준비가 되었어요.</Text>
          <Text style={styles.emptyBody}>완성한 부적은 이곳에서 다시 만날 수 있어요.</Text>
        </View>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg },
  hero: { minHeight: 310, borderRadius: radii.lg, borderWidth: 1, borderColor: 'rgba(183,131,63,0.42)', alignItems: 'center', justifyContent: 'center', padding: spacing.lg, ...shadow },
  sunMark: { marginBottom: spacing.sm },
  brand: { color: palette.ink, fontFamily: fontFamilies.serifBold, fontSize: 36, lineHeight: 42, letterSpacing: 2.4, textAlign: 'center' },
  tagline: { color: palette.muted, fontFamily: fontFamilies.serif, fontSize: 15, lineHeight: 24, textAlign: 'center', marginTop: spacing.md, letterSpacing: tightTracking(15) },
  actions: { gap: spacing.sm },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { color: palette.ink, fontFamily: fontFamilies.serifBold, fontSize: 20 },
  linkButton: { pointerEvents: 'box-only' },
  link: { color: palette.rose, fontFamily: fontFamilies.ui, fontSize: 13, fontWeight: '700' },
  recent: { pointerEvents: 'box-only', flexDirection: 'row', gap: spacing.md, padding: spacing.sm, borderRadius: radii.md, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border },
  pressed: { opacity: 0.82 },
  recentImage: { width: 96, height: 150, borderRadius: radii.sm, backgroundColor: '#F4E6CF' },
  recentCopy: { flex: 1, paddingVertical: spacing.sm, alignItems: 'flex-start', gap: spacing.sm },
  affirmation: { color: palette.ink, fontFamily: fontFamilies.serifMedium, fontSize: 16, lineHeight: 25 },
  date: { color: palette.muted, fontFamily: fontFamilies.ui, fontSize: 11 },
  empty: { minHeight: 170, borderRadius: radii.md, borderWidth: 1, borderColor: 'rgba(221,191,139,0.64)', alignItems: 'center', justifyContent: 'center', padding: spacing.lg, gap: spacing.sm, backgroundColor: 'rgba(255,253,248,0.62)' },
  emptyTitle: { color: palette.ink, fontFamily: fontFamilies.serifMedium, fontSize: 16, textAlign: 'center' },
  emptyBody: { color: palette.muted, fontFamily: fontFamilies.serif, fontSize: 13, textAlign: 'center' },
});
