import { StyleSheet, Text, View } from 'react-native';

import { fontFamilies, palette, radii } from '@/constants/design';
import type { TalismanStatus } from '@/utils/serialization';

export function StatusChip({ status, label }: { status: TalismanStatus; label?: string }) {
  const achieved = status === 'achieved';
  return (
    <View accessibilityLabel={label ?? (achieved ? '달성됨' : '진행 중')} style={[styles.chip, achieved && styles.achieved]}>
      <Text style={[styles.text, achieved && styles.achievedText]}>{label ?? (achieved ? 'Achieved' : 'Active')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { alignSelf: 'flex-start', borderRadius: radii.pill, borderWidth: 1, borderColor: '#91A168', backgroundColor: '#F4F5DB', paddingHorizontal: 9, paddingVertical: 4 },
  achieved: { borderColor: '#C49B69', backgroundColor: '#FFF0D8' },
  text: { color: palette.success, fontFamily: fontFamilies.ui, fontSize: 11, fontWeight: '700' },
  achievedText: { color: '#9A663E' },
});
