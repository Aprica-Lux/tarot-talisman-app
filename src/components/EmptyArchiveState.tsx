import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { PrimaryButton } from '@/components/Buttons';
import { fontFamilies, palette, spacing } from '@/constants/design';

export function EmptyArchiveState({ onCreate }: { onCreate: () => void }) {
  return (
    <View style={styles.wrap}>
      <Ionicons name="albums-outline" size={42} color={palette.gold} />
      <Text style={styles.title}>아직 만든 부적이 없어요.</Text>
      <Text style={styles.body}>한 가지 마음을 고르고, 오래 간직할 문장을 담아보세요.</Text>
      <PrimaryButton onPress={onCreate} style={styles.button}>첫 부적 만들기</PrimaryButton>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, minHeight: 380, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  title: { color: palette.ink, fontFamily: fontFamilies.serifBold, fontSize: 21 },
  body: { color: palette.muted, fontFamily: fontFamilies.serif, fontSize: 14, lineHeight: 22, textAlign: 'center', maxWidth: 280 },
  button: { width: '100%', marginTop: spacing.sm },
});
