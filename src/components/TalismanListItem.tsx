import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { StatusChip } from '@/components/StatusChip';
import { fontFamilies, palette, radii, spacing } from '@/constants/design';
import type { TalismanRecord } from '@/utils/serialization';

export function TalismanListItem({
  talisman,
  fallbackImage,
  onPress,
  selectionMode = false,
  selected = false,
}: {
  talisman: TalismanRecord;
  fallbackImage: any;
  onPress: () => void;
  selectionMode?: boolean;
  selected?: boolean;
}) {
  const [useFallback, setUseFallback] = useState(false);

  return (
    <Pressable
      accessibilityRole={selectionMode ? 'checkbox' : 'button'}
      accessibilityLabel={selectionMode ? `${talisman.displayDate}에 만든 부적 선택` : `${talisman.displayDate}에 만든 부적 상세 보기`}
      accessibilityState={selectionMode ? { checked: selected } : undefined}
      onPress={onPress}
      style={({ pressed }) => [styles.row, selected && styles.selectedRow, pressed && styles.pressed]}
    >
      {selectionMode ? (
        <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
          {selected ? <Ionicons name="checkmark" size={18} color={palette.white} /> : null}
        </View>
      ) : null}
      <Image
        source={!useFallback && talisman.imageUri ? { uri: talisman.imageUri } : fallbackImage}
        style={styles.thumb}
        resizeMode={useFallback ? 'contain' : 'cover'}
        onError={() => setUseFallback(true)}
      />
      <View style={[styles.copy, selectionMode && styles.copySelection]}>
        <Text numberOfLines={2} style={styles.affirmation}>{talisman.affirmationText}</Text>
        <View style={styles.meta}>
          <Text style={styles.date}>{talisman.displayDate}</Text>
          <StatusChip status={talisman.status} label={talisman.status === 'achieved' ? '이뤄짐' : '진행 중'} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { pointerEvents: 'box-only', flexDirection: 'row', gap: spacing.md, padding: spacing.sm, borderWidth: 1, borderColor: 'rgba(221,191,139,0.72)', borderRadius: radii.md, backgroundColor: palette.surface },
  selectedRow: { borderColor: palette.gold, backgroundColor: '#FFF8E8' },
  pressed: { opacity: 0.8 },
  checkbox: { position: 'absolute', zIndex: 2, top: spacing.sm, right: spacing.sm, width: 26, height: 26, borderRadius: 13, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.surface, alignItems: 'center', justifyContent: 'center' },
  checkboxSelected: { borderColor: palette.rose, backgroundColor: palette.rose },
  thumb: { width: 78, height: 112, borderRadius: radii.sm, backgroundColor: '#F3E6CF' },
  copy: { flex: 1, justifyContent: 'space-between', paddingVertical: spacing.xs },
  copySelection: { paddingRight: 30 },
  affirmation: { color: palette.ink, fontFamily: fontFamilies.serifMedium, fontSize: 15, lineHeight: 24 },
  meta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  date: { color: palette.muted, fontFamily: fontFamilies.ui, fontSize: 11 },
});
