import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton, SecondaryButton } from '@/components/Buttons';
import { fontFamilies, palette, radii, spacing } from '@/constants/design';

export function PermissionErrorSheet({
  visible,
  message,
  onRetry,
  onOpenSettings,
  onClose,
}: {
  visible: boolean;
  message: string;
  onRetry: () => void;
  onOpenSettings?: () => void;
  onClose: () => void;
}) {
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable accessibilityLabel="저장 오류 닫기" style={StyleSheet.absoluteFill} onPress={onClose} />
        <View accessibilityViewIsModal style={styles.sheet}>
          <Text style={styles.title}>저장할 수 없어요</Text>
          <Text style={styles.message}>{message}</Text>
          <PrimaryButton onPress={onRetry}>다시 시도</PrimaryButton>
          {onOpenSettings ? <SecondaryButton onPress={onOpenSettings}>앱 설정 확인</SecondaryButton> : null}
          <SecondaryButton onPress={onClose}>닫기</SecondaryButton>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(48,31,20,0.38)', justifyContent: 'flex-end' },
  sheet: { zIndex: 1, backgroundColor: palette.canvas, borderTopLeftRadius: radii.lg, borderTopRightRadius: radii.lg, padding: spacing.lg, paddingBottom: spacing.xl, gap: spacing.md },
  title: { color: palette.ink, fontFamily: fontFamilies.serifBold, fontSize: 22 },
  message: { color: palette.muted, fontFamily: fontFamilies.serif, fontSize: 14, lineHeight: 22 },
});
