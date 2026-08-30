import { StyleSheet, Text, TextInput, View } from 'react-native';

import { fontFamilies, palette, radii, spacing } from '@/constants/design';

export function AffirmationTextBox({
  label,
  value,
  onChangeText,
  maxLength,
  placeholder,
  minHeight = 132,
  error,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  maxLength: number;
  placeholder: string;
  minHeight?: number;
  error?: string;
}) {
  return (
    <View style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        maxLength={maxLength}
        multiline
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#AA9682"
        style={[styles.input, { minHeight }, error && styles.inputError]}
        textAlignVertical="top"
        value={value}
      />
      <View style={styles.meta}>
        <Text style={styles.error}>{error ?? ''}</Text>
        <Text style={styles.counter}>{value.length}/{maxLength}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  label: { color: palette.ink, fontFamily: fontFamilies.serifMedium, fontSize: 15 },
  input: { borderWidth: 1, borderColor: palette.border, borderRadius: radii.md, backgroundColor: palette.surface, color: palette.ink, fontFamily: fontFamilies.serif, fontSize: 16, lineHeight: 26, padding: spacing.md },
  inputError: { borderColor: palette.danger },
  meta: { minHeight: 20, flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  error: { color: palette.danger, fontFamily: fontFamilies.ui, fontSize: 12, flex: 1 },
  counter: { color: palette.muted, fontFamily: fontFamilies.ui, fontSize: 12 },
});
