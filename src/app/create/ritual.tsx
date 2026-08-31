import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Image, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { AppScreen } from '@/components/AppScreen';
import { AuraBackdrop } from '@/components/AuraBackdrop';
import { PrimaryButton, SecondaryButton } from '@/components/Buttons';
import { CountdownRing } from '@/components/CountdownRing';
import { ScreenHeader } from '@/components/ScreenHeader';
import { fontFamilies, palette, radii, spacing } from '@/constants/design';
import { getThemeById } from '@/data/themes';
import { getResolvedCardById } from '@/hooks/useResolvedCatalog';
import { useCreateFlow } from '@/store/CreateFlowContext';

const envSeconds = Number(process.env.EXPO_PUBLIC_RITUAL_TEST_SECONDS);
const RITUAL_SECONDS = __DEV__ && Number.isFinite(envSeconds) && envSeconds > 0 ? Math.floor(envSeconds) : 60;

export default function RitualScreen() {
  const { draft } = useCreateFlow();
  const theme = getThemeById(draft.themeId ?? '');
  const card = getResolvedCardById(draft.cardId);
  const [remaining, setRemaining] = useState(RITUAL_SECONDS);
  const [running, setRunning] = useState(false);
  const completed = useRef(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (intervalRef.current === null) return;
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  }, []);

  const completeRitual = useCallback(() => {
    if (completed.current) return;
    completed.current = true;
    clearTimer();
    setRunning(false);
    requestAnimationFrame(() => router.replace('/create/result'));
  }, [clearTimer]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') setRunning(false);
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!running || completed.current) return;
    intervalRef.current = setInterval(() => {
      setRemaining((value) => Math.max(0, value - 1));
    }, 1000);
    return clearTimer;
  }, [clearTimer, running]);

  useEffect(() => {
    if (remaining === 0) completeRitual();
  }, [completeRitual, remaining]);

  if (!theme || !card) {
    const target = theme ? '/create/card' : '/create/theme';
    return (
      <AppScreen>
        <ScreenHeader title="심상화" />
        <Text style={styles.error}>먼저 테마와 카드를 선택해주세요.</Text>
        <PrimaryButton onPress={() => router.replace(target)}>
          {theme ? '카드 선택으로 돌아가기' : '테마 선택으로 돌아가기'}
        </PrimaryButton>
      </AppScreen>
    );
  }

  return (
    <AppScreen contentStyle={styles.content}>
      <ScreenHeader title="카드와 문장에 집중하며 마음을 모아보세요." />
      <View style={styles.stage}>
        <AuraBackdrop primary={theme.colors.auraPrimary} secondary={theme.colors.auraSecondary} animated={running} />
        <Image source={card.image} style={styles.card} resizeMode="contain" />
      </View>
      <Text style={styles.guide}>{running ? '천천히 숨을 쉬며 이 문장을 마음속으로 읽어보세요.' : remaining < RITUAL_SECONDS ? '화면으로 돌아왔어요. 준비되면 이어서 집중하세요.' : '준비가 되면 1분 집중을 시작하세요.'}</Text>
      <CountdownRing remaining={remaining} total={RITUAL_SECONDS} />
      <Text style={[styles.affirmation, { color: theme.colors.text }]} numberOfLines={2}>{draft.affirmationText}</Text>
      <PrimaryButton disabled={running} onPress={() => setRunning(true)} style={styles.start}>
        {remaining < RITUAL_SECONDS ? '이어서 시작' : '시작'}
      </PrimaryButton>
      <SecondaryButton onPress={completeRitual} style={styles.finish}>
        완성된 부적 보기
      </SecondaryButton>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: 'center', paddingBottom: spacing.lg },
  stage: { width: '100%', flex: 1, minHeight: 230, maxHeight: 350, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: radii.lg },
  card: { width: '48%', height: '84%' },
  guide: { color: palette.muted, fontFamily: fontFamilies.serif, fontSize: 13, lineHeight: 21, textAlign: 'center', marginVertical: spacing.md },
  affirmation: { fontFamily: fontFamilies.serifMedium, fontSize: 15, lineHeight: 23, textAlign: 'center', marginTop: spacing.md, paddingHorizontal: spacing.lg },
  start: { width: '100%', marginTop: spacing.lg },
  finish: { width: '100%', marginTop: spacing.sm },
  error: { color: palette.danger, textAlign: 'center', fontFamily: fontFamilies.serif, fontSize: 15, lineHeight: 24, marginVertical: spacing.xl },
});
