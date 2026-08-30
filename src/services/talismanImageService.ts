import { Platform } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import type { RefObject } from 'react';
import type { View } from 'react-native';

const OUTPUT_WIDTH = 1080;
const OUTPUT_HEIGHT = 2400;

export type CapturedTalisman = {
  uri: string;
  width: typeof OUTPUT_WIDTH;
  height: typeof OUTPUT_HEIGHT;
  format: 'jpg';
};

export async function captureAndPersistTalisman(
  viewRef: RefObject<View | null>,
  id: string,
): Promise<CapturedTalisman> {
  if (!viewRef.current) throw new Error('Talisman canvas is not ready');

  const temporaryUri = await captureRef(viewRef, {
    format: 'jpg',
    quality: 0.95,
    result: 'tmpfile',
    width: OUTPUT_WIDTH,
    height: OUTPUT_HEIGHT,
  });

  if (Platform.OS === 'web') {
    return { uri: temporaryUri, width: OUTPUT_WIDTH, height: OUTPUT_HEIGHT, format: 'jpg' };
  }

  const { Directory, File, Paths } = await import('expo-file-system');
  const directory = new Directory(Paths.document, 'talismans');
  if (!directory.exists) directory.create({ idempotent: true, intermediates: true });

  const destination = new File(directory, `talisman_${id}.jpg`);
  const temporary = new File(temporaryUri);
  await temporary.copy(destination, { overwrite: true });
  if (!destination.exists) throw new Error('Persistent talisman file was not created');

  return { uri: destination.uri, width: OUTPUT_WIDTH, height: OUTPUT_HEIGHT, format: 'jpg' };
}

export async function saveTalismanToPhotoLibrary(uri: string): Promise<void> {
  const MediaLibrary = await import('expo-media-library');
  const permission = await MediaLibrary.requestPermissionsAsync(true);
  if (!permission.granted) {
    throw new Error('사진에 저장하려면 사진 접근 권한이 필요해요.');
  }
  await MediaLibrary.saveToLibraryAsync(uri);
}

export const TALISMAN_OUTPUT_SIZE = { width: OUTPUT_WIDTH, height: OUTPUT_HEIGHT } as const;
