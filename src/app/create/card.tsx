import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { AppScreen } from '@/components/AppScreen';
import { PrimaryButton } from '@/components/Buttons';
import { ScreenHeader } from '@/components/ScreenHeader';
import { TarotCardGridItem } from '@/components/TarotCardGridItem';
import { fontFamilies, palette, radii, spacing } from '@/constants/design';
import { getThemeById } from '@/data/themes';
import { tarotCardsWithAssets } from '@/hooks/useResolvedCatalog';
import { useCreateFlow } from '@/store/CreateFlowContext';

type Tab = 'recommended' | 'all';

export default function CardSelectScreen() {
  const { draft, setCard } = useCreateFlow();
  const [tab, setTab] = useState<Tab>('recommended');
  const theme = getThemeById(draft.themeId ?? '');
  const cards = useMemo(() => {
    if (tab === 'all' || !theme) return tarotCardsWithAssets;
    return theme.recommendedCards
      .map((number) => tarotCardsWithAssets.find((card) => card.number === number))
      .filter((card): card is (typeof tarotCardsWithAssets)[number] => Boolean(card));
  }, [tab, theme]);

  if (!theme) {
    return (
      <AppScreen>
        <ScreenHeader title="카드 선택" />
        <Text style={styles.error}>먼저 마음에 담을 테마를 선택해주세요.</Text>
        <PrimaryButton onPress={() => router.replace('/create/theme')}>테마 선택으로 돌아가기</PrimaryButton>
      </AppScreen>
    );
  }

  return (
    <AppScreen footer={<PrimaryButton disabled={!draft.cardId} onPress={() => router.push('/create/intention')}>다음</PrimaryButton>}>
      <ScreenHeader title="직관에 끌리는 카드를 선택하세요." subtitle="추천을 참고하거나, 전체 카드에서 자유롭게 고르세요." />
      <View style={styles.tabs}>
        <TabButton label="추천 카드" active={tab === 'recommended'} onPress={() => setTab('recommended')} />
        <TabButton label="전체 카드" active={tab === 'all'} onPress={() => setTab('all')} />
      </View>
      <View accessibilityRole="radiogroup" style={styles.grid}>
        {cards.map((card) => (
          <TarotCardGridItem key={card.id} card={card} selected={draft.cardId === card.id} onPress={() => setCard(card.id)} />
        ))}
      </View>
    </AppScreen>
  );
}

function TabButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="tab" accessibilityState={{ selected: active }} onPress={onPress} style={[styles.tab, active && styles.tabActive]}>
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', borderRadius: radii.md, backgroundColor: '#F3E8D5', padding: 4, marginBottom: spacing.lg },
  tab: { pointerEvents: 'box-only', flex: 1, minHeight: 42, alignItems: 'center', justifyContent: 'center', borderRadius: radii.sm },
  tabActive: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border },
  tabText: { color: palette.muted, fontFamily: fontFamilies.serifMedium, fontSize: 14 },
  tabTextActive: { color: palette.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: '2.9%', rowGap: spacing.md, paddingBottom: spacing.md },
  error: { color: palette.danger, fontFamily: fontFamilies.serif, fontSize: 15, lineHeight: 24, textAlign: 'center', marginVertical: spacing.xl },
});
