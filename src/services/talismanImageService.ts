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

export class PhotoLibraryPermissionError extends Error {
  constructor(readonly canAskAgain: boolean) {
    super('사진에 저장하려면 사진 접근 권한이 필요해요.');
    this.name = 'PhotoLibraryPermissionError';
  }
}

function logPhotoSaveFailure(
  stage: string,
  reason: unknown,
  details?: Record<string, unknown>,
) {
  const error = reason instanceof Error
    ? { name: reason.name, message: reason.message, stack: reason.stack }
    : { reason };
  console.error(`[TalismanPhotoSave] ${stage}`, { ...details, ...error });
}

async function resizeWebCapture(dataUri: string): Promise<string> {
  const image = new window.Image();
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error('Captured talisman image could not be decoded'));
    image.src = dataUri;
  });

  const canvas = document.createElement('canvas');
  canvas.width = OUTPUT_WIDTH;
  canvas.height = OUTPUT_HEIGHT;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Talisman export canvas is unavailable');
  context.drawImage(image, 0, 0, OUTPUT_WIDTH, OUTPUT_HEIGHT);
  return canvas.toDataURL('image/jpeg', 0.95);
}

export async function captureAndPersistTalisman(
  viewRef: RefObject<View | null>,
  id: string,
): Promise<CapturedTalisman> {
  if (!viewRef.current) throw new Error('Talisman canvas is not ready');

  const temporaryUri = await captureRef(
    viewRef,
    Platform.OS === 'web'
      ? { format: 'jpg', quality: 0.95, result: 'data-uri' }
      : {
          format: 'jpg',
          quality: 0.95,
          result: 'tmpfile',
          width: OUTPUT_WIDTH,
          height: OUTPUT_HEIGHT,
        },
  );

  if (Platform.OS === 'web') {
    const resizedUri = await resizeWebCapture(temporaryUri);
    return { uri: resizedUri, width: OUTPUT_WIDTH, height: OUTPUT_HEIGHT, format: 'jpg' };
  }

  const { Directory, File, Paths } = await import('expo-file-system');
  const directory = new Directory(Paths.document, 'talismans');
  if (!directory.exists) directory.create({ idempotent: true, intermediates: true });

  const destination = new File(directory, `talisman_${id}.jpg`);
  const temporary = new File(temporaryUri);
  await temporary.copy(destination, { overwrite: true });
  if (!destination.exists) throw new Error('Persistent talisman file was not created');

  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    console.info('[TalismanCapture] persisted', {
      temporaryUri,
      destinationUri: destination.uri,
      exists: destination.exists,
      size: destination.size,
    });
  }

  return { uri: destination.uri, width: OUTPUT_WIDTH, height: OUTPUT_HEIGHT, format: 'jpg' };
}

export async function saveTalismanToPhotoLibrary(uri: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (!/^data:image\/(jpeg|png);base64,/i.test(uri)) {
      throw new Error('저장된 이미지 파일을 찾을 수 없어요.');
    }
    const link = document.createElement('a');
    link.href = uri;
    link.download = `talisman.${uri.startsWith('data:image/png') ? 'png' : 'jpg'}`;
    document.body.appendChild(link);
    try {
      link.click();
    } finally {
      link.remove();
    }
    return;
  }

  let MediaLibrary: typeof import('expo-media-library');
  try {
    MediaLibrary = await import('expo-media-library');
  } catch (reason) {
    logPhotoSaveFailure('media-library-import', reason, { uri });
    throw new Error('이미지를 저장하지 못했어요. 다시 시도해주세요.');
  }

  let sourceFile: InstanceType<typeof import('expo-file-system').File>;
  try {
    const { File } = await import('expo-file-system');
    sourceFile = new File(uri);
    if (!sourceFile.exists || !sourceFile.size) {
      throw new Error('Talisman JPEG does not exist or is empty');
    }
  } catch (reason) {
    logPhotoSaveFailure('source-file-validation', reason, { uri });
    throw new Error('이미지를 저장하지 못했어요. 다시 시도해주세요.');
  }

  let permission: Awaited<ReturnType<typeof MediaLibrary.requestPermissionsAsync>>;
  try {
    permission = await MediaLibrary.requestPermissionsAsync(true, ['photo']);
  } catch (reason) {
    logPhotoSaveFailure('permission-request', reason, {
      uri,
      exists: sourceFile.exists,
      size: sourceFile.size,
    });
    throw new Error('이미지를 저장하지 못했어요. 다시 시도해주세요.');
  }

  if (!permission.granted) {
    logPhotoSaveFailure('permission-denied', new PhotoLibraryPermissionError(permission.canAskAgain), {
      status: permission.status,
      canAskAgain: permission.canAskAgain,
      accessPrivileges: permission.accessPrivileges,
    });
    throw new PhotoLibraryPermissionError(permission.canAskAgain);
  }

  try {
    if (typeof __DEV__ !== 'undefined' && __DEV__) {
      console.info('[TalismanPhotoSave] asset-create', {
        uri,
        exists: sourceFile.exists,
        size: sourceFile.size,
        extension: sourceFile.extension,
      });
    }
    await MediaLibrary.Asset.create(uri);
  } catch (reason) {
    logPhotoSaveFailure('asset-create', reason, {
      uri,
      exists: sourceFile.exists,
      size: sourceFile.size,
      extension: sourceFile.extension,
    });
    throw new Error('이미지를 저장하지 못했어요. 다시 시도해주세요.');
  }
}

export const TALISMAN_OUTPUT_SIZE = { width: OUTPUT_WIDTH, height: OUTPUT_HEIGHT } as const;
