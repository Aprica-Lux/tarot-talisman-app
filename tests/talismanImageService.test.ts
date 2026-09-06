import { beforeEach, describe, expect, it, vi } from 'vitest';

const requestPermissionsAsync = vi.fn();
const createAsset = vi.fn();
const fileState = vi.hoisted(() => ({ exists: true, size: 1024 }));

vi.mock('react-native', () => ({ Platform: { OS: 'android' } }));
vi.mock('react-native-view-shot', () => ({ captureRef: vi.fn() }));
vi.mock('expo-media-library', () => ({
  requestPermissionsAsync,
  Asset: { create: createAsset },
}));
vi.mock('expo-file-system', () => ({
  File: class MockFile {
    exists = fileState.exists;
    size = fileState.size;
    extension = '.jpg';

    constructor(readonly uri: string) {}
  },
}));

import {
  PhotoLibraryPermissionError,
  saveTalismanToPhotoLibrary,
} from '../src/services/talismanImageService';

describe('Android talisman photo saving', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fileState.exists = true;
    fileState.size = 1024;
  });

  it('validates the JPEG, requests photo write permission, and creates a media asset', async () => {
    requestPermissionsAsync.mockResolvedValue({
      granted: true,
      status: 'granted',
      canAskAgain: true,
      accessPrivileges: 'all',
    });
    createAsset.mockResolvedValue({ id: 'asset-1' });

    await saveTalismanToPhotoLibrary('file:///documents/talismans/talisman_1.jpg');

    expect(requestPermissionsAsync).toHaveBeenCalledWith(true, ['photo']);
    expect(createAsset).toHaveBeenCalledWith(
      'file:///documents/talismans/talisman_1.jpg',
    );
  });

  it('preserves permission retry information without exposing a technical error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    requestPermissionsAsync.mockResolvedValue({
      granted: false,
      status: 'denied',
      canAskAgain: false,
      accessPrivileges: 'none',
    });

    await expect(
      saveTalismanToPhotoLibrary('file:///documents/talismans/talisman_1.jpg'),
    ).rejects.toMatchObject({
      message: '사진에 저장하려면 사진 접근 권한이 필요해요.',
      canAskAgain: false,
    } satisfies Partial<PhotoLibraryPermissionError>);
    expect(createAsset).not.toHaveBeenCalled();
  });

  it('logs the native asset error and keeps the existing Korean user message', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const nativeError = new Error('Unable to copy file into external storage');
    requestPermissionsAsync.mockResolvedValue({
      granted: true,
      status: 'granted',
      canAskAgain: true,
      accessPrivileges: 'all',
    });
    createAsset.mockRejectedValue(nativeError);

    await expect(
      saveTalismanToPhotoLibrary('file:///documents/talismans/talisman_1.jpg'),
    ).rejects.toThrow('이미지를 저장하지 못했어요. 다시 시도해주세요.');
    expect(consoleError).toHaveBeenCalledWith(
      '[TalismanPhotoSave] asset-create',
      expect.objectContaining({
        exists: true,
        extension: '.jpg',
        size: 1024,
        message: nativeError.message,
        stack: nativeError.stack,
      }),
    );
  });

  it.each([
    { exists: false, size: 0 },
    { exists: true, size: 0 },
  ])('rejects missing or empty saved images before requesting permission: %o', async (state) => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    Object.assign(fileState, state);
    await expect(saveTalismanToPhotoLibrary('file:///documents/missing.jpg'))
      .rejects.toThrow('이미지를 저장하지 못했어요. 다시 시도해주세요.');
    expect(requestPermissionsAsync).not.toHaveBeenCalled();
    expect(createAsset).not.toHaveBeenCalled();
  });

  it('can retry the same saved image after permission is denied', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    requestPermissionsAsync
      .mockResolvedValueOnce({ granted: false, canAskAgain: true })
      .mockResolvedValueOnce({ granted: true });
    createAsset.mockResolvedValue({ id: 'retried-asset' });
    const uri = 'file:///documents/talismans/talisman_1.jpg';
    await expect(saveTalismanToPhotoLibrary(uri)).rejects.toBeInstanceOf(PhotoLibraryPermissionError);
    await expect(saveTalismanToPhotoLibrary(uri)).resolves.toBeUndefined();
    expect(createAsset).toHaveBeenCalledExactlyOnceWith(uri);
  });
});
