import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { AffirmationTextBox } from '@/components/AffirmationTextBox';
import { AppScreen } from '@/components/AppScreen';
import { PrimaryButton } from '@/components/Buttons';
import { ScreenHeader } from '@/components/ScreenHeader';
import { fontFamilies, palette, radii, spacing } from '@/constants/design';
import { getThemeById } from '@/data/themes';
import { getResolvedCardById } from '@/hooks/useResolvedCatalog';
import { useCreateFlow } from '@/store/CreateFlowContext';
import { fitsAffirmationCanvas, normalizeAffirmation, validateAffirmation } from '@/utils/affirmation';
import { formatLocalDate } from '@/utils/date';

export default function IntentionScreen() {
  const { draft, setAffirmationText, setMemo } = useCreateFlow();
  const [error, setError] = useState<string>();
  const theme = getThemeById(draft.themeId ?? '');
  const card = getResolvedCardById(draft.cardId);

  if (!theme || !card) {
    const target = theme ? '/create/card' : '/create/theme';
    return (
      <AppScreen>
        <ScreenHeader title="소원 작성" />
        <Text style={styles.flowError}>먼저 테마와 카드를 선택해주세요.</Text>
        <PrimaryButton onPress={() => router.replace(target)}>
          {theme ? '카드 선택으로 돌아가기' : '테마 선택으로 돌아가기'}
        </PrimaryButton>
      </AppScreen>
    );
  }

  const continueFlow = () => {
    const validation = validateAffirmation(draft.affirmationText);
    if (!validation.valid) {
      setError(validation.reason === 'empty' ? '소원 문구를 입력해주세요.' : '문구가 지정된 영역을 넘어요. 조금 더 짧게 작성해주세요.');
      return;
    }
    if (!fitsAffirmationCanvas(validation.value)) {
      setError('문구가 지정된 영역을 넘어요. 조금 더 짧게 작성해주세요.');
      return;
    }
    setError(undefined);
    setAffirmationText(normalizeAffirmation(validation.value));
    router.push('/create/ritual');
  };

  return (
    <AppScreen keyboardAware footer={<PrimaryButton onPress={continueFlow}>1분 심상화 시작</PrimaryButton>}>
      <ScreenHeader title="당신의 소원을 문장으로 적어보세요." subtitle="현재의 마음을 있는 그대로 적어도 괜찮아요." />
      <View style={styles.form}>
        <AffirmationTextBox
          label="소원 / 확언"
          value={draft.affirmationText}
          onChangeText={(value) => { setAffirmationText(value); if (error) setError(undefined); }}
          maxLength={80}
          placeholder={theme?.affirmationExample ?? '오래 바라보고 싶은 문장을 적어보세요.'}
          error={error}
        />
        <AffirmationTextBox
          label="메모 (선택)"
          value={draft.memo}
          onChangeText={setMemo}
          maxLength={200}
          minHeight={104}
          placeholder="이 마음을 담게 된 이유를 기록해보세요. 메모는 부적 이미지에 표시되지 않아요."
        />
        <View style={styles.dateBox}>
          <Text style={styles.dateLabel}>생성 날짜</Text>
          <Text style={styles.date}>{formatLocalDate()}</Text>
        </View>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  dateBox: { borderWidth: 1, borderColor: palette.border, backgroundColor: palette.surface, borderRadius: radii.md, padding: spacing.md, flexDirection: 'row', justifyContent: 'space-between' },
  dateLabel: { color: palette.ink, fontFamily: fontFamilies.serifMedium, fontSize: 14 },
  date: { color: palette.muted, fontFamily: fontFamilies.ui, fontSize: 14 },
  flowError: { color: palette.danger, fontFamily: fontFamilies.serif, fontSize: 15, lineHeight: 24, textAlign: 'center', marginVertical: spacing.xl },
});
