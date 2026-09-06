import { useCallback, useState } from 'react';
import { Alert, Image, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';

import { AppScreen } from '@/components/AppScreen';
import { PrimaryButton, SecondaryButton } from '@/components/Buttons';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PermissionErrorSheet } from '@/components/PermissionErrorSheet';
import { StatusChip } from '@/components/StatusChip';
import { fontFamilies, palette, radii, spacing } from '@/constants/design';
import { getThemeById } from '@/data/themes';
import { getResolvedCardById } from '@/hooks/useResolvedCatalog';
import { talismanRepository } from '@/repositories';
import { deleteTalismanAndInternalImage } from '@/services/talismanDeletionService';
import { PhotoLibraryPermissionError, saveTalismanToPhotoLibrary } from '@/services/talismanImageService';
import type { TalismanRecord } from '@/utils/serialization';

export default function ArchiveDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const [item, setItem] = useState<TalismanRecord | null>(null);
  const [missingImage, setMissingImage] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string>();
  const [showPhotoSettings, setShowPhotoSettings] = useState(false);
  const [saved, setSaved] = useState(false);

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
  const saveImage = async () => {
    if (saving) return;
    setSaving(true);
    setSaved(false);
    setSaveError(undefined);
    setShowPhotoSettings(false);
    try {
      await saveTalismanToPhotoLibrary(item.imageUri);
      setSaved(true);
    } catch (reason) {
      setShowPhotoSettings(reason instanceof PhotoLibraryPermissionError && !reason.canAskAgain);
      setSaveError(reason instanceof Error ? reason.message : '이미지를 저장하지 못했어요. 다시 시도해주세요.');
    } finally {
      setSaving(false);
    }
  };
  const openPhotoSettings = async () => {
    try {
      await Linking.openSettings();
    } catch {
      setSaveError('앱 설정을 열지 못했어요. 기기의 설정에서 사진 접근 권한을 확인해주세요.');
    }
  };
  const toggleStatus = async () => {
    const updated = await talismanRepository.updateTalismanStatus(item.id, item.status === 'active' ? 'achieved' : 'active');
    if (updated) setItem(updated);
  };

  const deleteTalisman = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await deleteTalismanAndInternalImage(item.id);
      router.replace('/archive');
    } catch (reason) {
      console.error('[TalismanDeletion] record-delete', reason, { id: item.id });
      Alert.alert('삭제할 수 없어요', '부적을 삭제하지 못했어요. 다시 시도해주세요.');
    } finally {
      setDeleting(false);
    }
  };

  const confirmDeletion = () => {
    Alert.alert(
      '이 부적을 삭제할까요?',
      '삭제한 부적은 복구할 수 없어요.',
      [
        { text: '취소', style: 'cancel' },
        { text: '삭제', style: 'destructive', onPress: () => void deleteTalisman() },
      ],
    );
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
      <SecondaryButton loading={saving} onPress={saveImage}>부적 다시 저장하기</SecondaryButton>
      {saved ? <Text accessibilityLiveRegion="polite" style={styles.saved}>{Platform.OS === 'web' ? '부적 이미지 다운로드를 요청했어요.' : '부적을 사진에 저장했어요.'}</Text> : null}
      <SecondaryButton onPress={() => router.push('/modal/wallpaper-help')}>배경화면 설정 방법</SecondaryButton>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="이 부적 삭제하기"
        disabled={deleting}
        onPress={confirmDeletion}
        style={({ pressed }) => [styles.deleteButton, pressed && styles.deleteButtonPressed, deleting && styles.deleteButtonDisabled]}
      >
        <Text style={styles.deleteButtonText}>이 부적 삭제하기</Text>
      </Pressable>
      <PermissionErrorSheet
        visible={Boolean(saveError)}
        message={saveError ?? ''}
        onRetry={saveImage}
        onOpenSettings={showPhotoSettings ? openPhotoSettings : undefined}
        onClose={() => setSaveError(undefined)}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  saved: { color: palette.success, textAlign: 'center', marginVertical: spacing.sm },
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
  deleteButton: { pointerEvents: 'box-only', minHeight: 52, borderRadius: radii.pill, borderWidth: 1, borderColor: palette.danger, backgroundColor: palette.surface, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg, marginTop: spacing.sm },
  deleteButtonPressed: { opacity: 0.82 },
  deleteButtonDisabled: { opacity: 0.45 },
  deleteButtonText: { color: palette.danger, fontFamily: fontFamilies.serifMedium, fontSize: 16 },
});
