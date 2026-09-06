import { useEffect, useRef, useState } from 'react';
import { Alert, Linking, Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';

import { AppScreen } from '@/components/AppScreen';
import { PrimaryButton, SecondaryButton } from '@/components/Buttons';
import { PermissionErrorSheet } from '@/components/PermissionErrorSheet';
import { TalismanCanvas } from '@/components/TalismanCanvas';
import { fontFamilies, palette, radii, spacing } from '@/constants/design';
import { getThemeById } from '@/data/themes';
import { getResolvedCardById } from '@/hooks/useResolvedCatalog';
import { talismanRepository } from '@/repositories';
import {
  captureAndPersistTalisman,
  PhotoLibraryPermissionError,
  saveTalismanToPhotoLibrary,
} from '@/services/talismanImageService';
import { useCreateFlow } from '@/store/CreateFlowContext';
import { createTalismanId } from '@/utils/id';
import { formatLocalDate } from '@/utils/date';

export default function ResultScreen() {
  const { width: windowWidth } = useWindowDimensions();
  const { draft, resetDraft } = useCreateFlow();
  const theme = getThemeById(draft.themeId ?? '');
  const card = getResolvedCardById(draft.cardId);
  const canvasRef = useRef<View>(null);
  const idRef = useRef(createTalismanId());
  const started = useRef(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [imageUri, setImageUri] = useState<string>();
  const [preparing, setPreparing] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const [showPhotoSettings, setShowPhotoSettings] = useState(false);
  const [captureAttempt, setCaptureAttempt] = useState(0);
  const [displayDate] = useState(formatLocalDate);
  const canvasWidth = Math.min(windowWidth - 48, 360);

  useEffect(() => {
    if (!canvasReady || !theme || !card || started.current) return;
    started.current = true;
    const timer = setTimeout(async () => {
      try {
        const captured = await captureAndPersistTalisman(canvasRef, idRef.current);
        await talismanRepository.createTalisman({
          id: idRef.current,
          themeId: theme.id,
          cardId: card.id,
          affirmationText: draft.affirmationText,
          memo: draft.memo.trim() || undefined,
          displayDate,
          imageUri: captured.uri,
        });
        setImageUri(captured.uri);
      } catch (reason) {
        console.error('[TalismanCapture] image-generation', reason);
        started.current = false;
        setError('부적 이미지를 만드는 중 문제가 발생했어요.');
      } finally {
        setPreparing(false);
      }
    }, Platform.OS === 'web' ? 250 : 80);
    return () => clearTimeout(timer);
  }, [canvasReady, captureAttempt, card, displayDate, draft.affirmationText, draft.memo, theme]);

  if (!theme || !card) {
    return <AppScreen><Text style={styles.message}>완성할 부적 정보가 없어요. 처음부터 다시 만들어주세요.</Text><PrimaryButton onPress={() => router.replace('/create/theme')}>처음부터 만들기</PrimaryButton></AppScreen>;
  }

  const saveToPhotos = async () => {
    if (!imageUri || saving) return;
    setSaving(true);
    setError(undefined);
    setShowPhotoSettings(false);
    try {
      await saveTalismanToPhotoLibrary(imageUri);
      Alert.alert('저장 완료', '완성한 부적을 사진에 저장했어요.');
    } catch (reason) {
      console.error('[TalismanPhotoSave] result-screen', reason, { imageUri });
      setShowPhotoSettings(reason instanceof PhotoLibraryPermissionError && !reason.canAskAgain);
      setError(reason instanceof Error ? reason.message : '이미지를 저장하지 못했어요. 다시 시도해주세요.');
    } finally {
      setSaving(false);
    }
  };

  const startAgain = () => {
    resetDraft();
    router.dismissAll();
    router.replace('/create/theme');
  };

  const retryCapture = () => {
    started.current = false;
    setError(undefined);
    setPreparing(true);
    setCaptureAttempt((value) => value + 1);
  };

  const openArchive = () => {
    resetDraft();
    router.dismissAll();
    router.replace('/archive');
  };

  const openPhotoSettings = async () => {
    try {
      await Linking.openSettings();
    } catch (reason) {
      console.error('[TalismanPhotoSave] open-settings', reason);
    }
  };

  return (
    <AppScreen contentStyle={styles.content}>
      <Text style={styles.title}>부적이 완성되었습니다.</Text>
      <Text style={styles.subtitle}>{preparing ? '고해상도 이미지를 안전하게 보관하고 있어요.' : '당신의 소원이 이 빛과 함께 오래 머물기를 바라요.'}</Text>
      <View onLayout={() => setCanvasReady(true)} style={styles.preview}>
        <TalismanCanvas ref={canvasRef} width={canvasWidth} theme={theme} card={card} affirmationText={draft.affirmationText} displayDate={displayDate} />
      </View>
      <PrimaryButton loading={saving || preparing} disabled={!imageUri} onPress={saveToPhotos}>부적 저장하기</PrimaryButton>
      <SecondaryButton onPress={startAgain}>새 부적 만들기</SecondaryButton>
      <SecondaryButton onPress={openArchive}>내 부적함 보기</SecondaryButton>
      <SecondaryButton onPress={() => router.push('/modal/wallpaper-help')}>배경화면 설정 방법</SecondaryButton>
      <PermissionErrorSheet
        visible={Boolean(error)}
        message={error ?? ''}
        onRetry={imageUri ? saveToPhotos : retryCapture}
        onOpenSettings={showPhotoSettings ? openPhotoSettings : undefined}
        onClose={() => setError(undefined)}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: 'stretch', gap: spacing.sm },
  title: { color: palette.ink, fontFamily: fontFamilies.serifBold, fontSize: 25, textAlign: 'center', marginTop: spacing.sm },
  subtitle: { color: palette.muted, fontFamily: fontFamilies.serif, fontSize: 13, lineHeight: 21, textAlign: 'center', marginBottom: spacing.md },
  preview: { alignSelf: 'center', borderRadius: radii.md, overflow: 'hidden', marginBottom: spacing.md, borderWidth: 1, borderColor: palette.border },
  message: { color: palette.ink, fontFamily: fontFamilies.serifMedium, fontSize: 18, lineHeight: 28, textAlign: 'center', marginVertical: spacing.xl },
});
