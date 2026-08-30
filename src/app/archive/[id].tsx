import { useCallback, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';

import { AppScreen } from '@/components/AppScreen';
import { PrimaryButton, SecondaryButton } from '@/components/Buttons';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatusChip } from '@/components/StatusChip';
import { fontFamilies, palette, radii, spacing } from '@/constants/design';
import { getThemeById } from '@/data/themes';
import { getResolvedCardById } from '@/hooks/useResolvedCatalog';
import { talismanRepository } from '@/repositories';
import type { TalismanRecord } from '@/utils/serialization';

export default function ArchiveDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const [item, setItem] = useState<TalismanRecord | null>(null);
  const [missingImage, setMissingImage] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      talismanRepository.getTalismanById(params.id).then((value) => { if (active) setItem(value); });
      return () => { active = false; };
    }, [params.id]),
  );

  if (!item) {
    return <AppScreen><ScreenHeader title="부적 상세" /><Text style={styles.empty}>부적을 찾을 수 없어요.</Text><PrimaryButton onPress={() => router.replace('/archive')}>부적함으로 돌아가기</PrimaryButton></AppScreen>;
  }

  const theme = getThemeById(item.themeId);
  const card = getResolvedCardById(item.cardId);
  const toggleStatus = async () => {
    const updated = await talismanRepository.updateTalismanStatus(item.id, item.status === 'active' ? 'achieved' : 'active');
    if (updated) setItem(updated);
  };

  return (
    <AppScreen>
      <ScreenHeader title="부적 상세" />
      {!missingImage ? (
        <Image source={{ uri: item.imageUri }} style={styles.image} resizeMode="cover" onError={() => setMissingImage(true)} />
      ) : (
        <View style={styles.imageError}>
          {card ? <Image source={card.image} style={styles.cardFallback} resizeMode="contain" /> : null}
          <Text style={styles.errorText}>저장된 이미지 파일을 찾을 수 없어요.</Text>
        </View>
      )}
      <View style={styles.panel}>
        <Text style={styles.affirmation}>{item.affirmationText}</Text>
        <View style={styles.row}><Text style={styles.label}>날짜</Text><Text style={styles.value}>{item.displayDate}</Text></View>
        <View style={styles.row}><Text style={styles.label}>테마</Text><Text style={styles.value}>{theme?.nameKr ?? item.themeId}</Text></View>
        <View style={styles.row}><Text style={styles.label}>카드</Text><Text style={styles.value}>{card ? `${card.nameKr} · ${card.nameEn}` : item.cardId}</Text></View>
        <View style={styles.row}><Text style={styles.label}>상태</Text><StatusChip status={item.status} /></View>
        {item.memo ? <View style={styles.memo}><Text style={styles.label}>메모</Text><Text style={styles.memoText}>{item.memo}</Text></View> : null}
      </View>
      <PrimaryButton onPress={toggleStatus}>{item.status === 'active' ? 'Achieved로 변경' : 'Active로 되돌리기'}</PrimaryButton>
      <SecondaryButton onPress={() => router.push('/modal/wallpaper-help')}>배경화면 설정 방법</SecondaryButton>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  image: { width: '78%', alignSelf: 'center', aspectRatio: 9 / 20, borderRadius: radii.md, backgroundColor: '#F3E6CF', marginBottom: spacing.lg },
  imageError: { width: '78%', alignSelf: 'center', aspectRatio: 9 / 20, borderRadius: radii.md, backgroundColor: '#F3E6CF', marginBottom: spacing.lg, alignItems: 'center', justifyContent: 'center', padding: spacing.md },
  cardFallback: { width: '70%', height: '68%' },
  errorText: { color: palette.danger, fontFamily: fontFamilies.serif, textAlign: 'center', fontSize: 12 },
  panel: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border, borderRadius: radii.md, padding: spacing.lg, gap: spacing.md, marginBottom: spacing.md },
  affirmation: { color: palette.ink, fontFamily: fontFamilies.serifMedium, fontSize: 20, lineHeight: 31, textAlign: 'center', marginBottom: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  label: { color: palette.muted, fontFamily: fontFamilies.ui, fontSize: 12, fontWeight: '700' },
  value: { color: palette.ink, fontFamily: fontFamilies.serif, fontSize: 13, flex: 1, textAlign: 'right' },
  memo: { borderTopWidth: 1, borderTopColor: '#EAD9BC', paddingTop: spacing.md, gap: spacing.sm },
  memoText: { color: palette.ink, fontFamily: fontFamilies.serif, fontSize: 14, lineHeight: 22 },
  empty: { color: palette.muted, fontFamily: fontFamilies.serif, textAlign: 'center', marginVertical: spacing.xl },
});
