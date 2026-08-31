import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  NotoSerifKR_400Regular,
} from '@expo-google-fonts/noto-serif-kr/400Regular';
import {
  NotoSerifKR_500Medium,
} from '@expo-google-fonts/noto-serif-kr/500Medium';
import {
  NotoSerifKR_700Bold,
} from '@expo-google-fonts/noto-serif-kr/700Bold';
import { useFonts } from '@expo-google-fonts/noto-serif-kr/useFonts';

import { CreateFlowProvider } from '@/store/CreateFlowContext';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    NotoSerifKR_400Regular,
    NotoSerifKR_500Medium,
    NotoSerifKR_700Bold,
  });

  useEffect(() => {
    if (loaded || error) void SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <SafeAreaProvider>
      <CreateFlowProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="create/theme" />
          <Stack.Screen name="create/card" />
          <Stack.Screen name="create/intention" />
          <Stack.Screen name="create/ritual" options={{ gestureEnabled: false }} />
          <Stack.Screen name="create/result" options={{ gestureEnabled: false }} />
          <Stack.Screen name="archive/index" />
          <Stack.Screen name="archive/[id]" />
          <Stack.Screen name="modal/wallpaper-help" options={{ presentation: 'modal' }} />
        </Stack>
      </CreateFlowProvider>
    </SafeAreaProvider>
  );
}
