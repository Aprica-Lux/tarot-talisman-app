import { Platform, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { AppScreen } from '@/components/AppScreen';
import { PrimaryButton } from '@/components/Buttons';
import { fontFamilies, palette, radii, spacing } from '@/constants/design';

export default function WallpaperHelpScreen() {
  const platformGuide = Platform.OS === 'android'
    ? '사진 앱에서 저장한 이미지를 열고 메뉴에서 배경화면 설정을 선택하세요.'
    : Platform.OS === 'ios'
      ? '사진 앱에서 저장한 이미지를 열고 공유 메뉴의 배경화면 사용을 선택하세요.'
      : '모바일 사진 앱에서 저장한 이미지를 열고 배경화면 설정 메뉴를 사용하세요.';

  return (
    <AppScreen contentStyle={styles.content}>
      <View style={styles.icon}><Ionicons name="phone-portrait-outline" size={42} color={palette.gold} /></View>
      <Text style={styles.title}>배경화면으로 간직하기</Text>
      <Text style={styles.lead}>{platformGuide}</Text>
      <View style={styles.steps}>
        <Step number="1" text="Save Talisman 버튼으로 이미지를 사진에 저장합니다." />
        <Step number="2" text="사진 앱에서 완성한 부적 이미지를 엽니다." />
        <Step number="3" text="배경화면 설정 메뉴에서 잠금화면 또는 홈 화면을 선택합니다." />
      </View>
      <Text style={styles.note}>메뉴 이름은 기기와 운영체제 버전에 따라 조금 다를 수 있어요.</Text>
      <PrimaryButton onPress={() => router.back()}>확인</PrimaryButton>
    </AppScreen>
  );
}

function Step({ number, text }: { number: string; text: string }) {
  return <View style={styles.step}><View style={styles.number}><Text style={styles.numberText}>{number}</Text></View><Text style={styles.stepText}>{text}</Text></View>;
}

const styles = StyleSheet.create({
  content: { justifyContent: 'center', gap: spacing.lg },
  icon: { width: 78, height: 78, borderRadius: 39, backgroundColor: '#FFF0CE', alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  title: { color: palette.ink, fontFamily: fontFamilies.serifBold, fontSize: 26, textAlign: 'center' },
  lead: { color: palette.muted, fontFamily: fontFamilies.serif, fontSize: 15, lineHeight: 24, textAlign: 'center' },
  steps: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border, borderRadius: radii.md, padding: spacing.lg, gap: spacing.lg },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  number: { width: 28, height: 28, borderRadius: 14, backgroundColor: palette.rose, alignItems: 'center', justifyContent: 'center' },
  numberText: { color: palette.white, fontFamily: fontFamilies.ui, fontWeight: '800', fontSize: 12 },
  stepText: { flex: 1, color: palette.ink, fontFamily: fontFamilies.serif, fontSize: 14, lineHeight: 22 },
  note: { color: palette.muted, fontFamily: fontFamilies.ui, fontSize: 12, lineHeight: 18, textAlign: 'center' },
});
