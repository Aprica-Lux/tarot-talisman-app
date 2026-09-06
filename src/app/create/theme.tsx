import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppScreen } from '@/components/AppScreen';
import { PrimaryButton } from '@/components/Buttons';
import { ScreenHeader } from '@/components/ScreenHeader';
import { ThemeOptionCard } from '@/components/ThemeOptionCard';
import { spacing } from '@/constants/design';
import { themeList } from '@/data/themes';
import { useCreateFlow } from '@/store/CreateFlowContext';

export default function ThemeSelectScreen() {
  const { draft, setTheme } = useCreateFlow();
  const handleNext = () => {
    router.push('/create/card');
  };

  return (
    <AppScreen
      footer={<PrimaryButton disabled={!draft.themeId} onPress={handleNext} style={styles.nextButton}>다음</PrimaryButton>}
    >
      <ScreenHeader title="어떤 마음을 담고 싶나요?" subtitle="지금 가장 오래 바라보고 싶은 마음을 선택하세요." />
      <View accessibilityRole="radiogroup" style={styles.grid}>
        {themeList.map((theme) => (
          <ThemeOptionCard key={theme.id} theme={theme} selected={draft.themeId === theme.id} onPress={() => setTheme(theme.id)} />
        ))}
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  nextButton: { pointerEvents: 'auto' },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: spacing.sm,
    rowGap: spacing.md,
    paddingTop: spacing.md,
  },
});
