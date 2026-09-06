import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-native', () => ({ Platform: { OS: 'web' } }));
vi.mock('react-native-view-shot', () => ({ captureRef: vi.fn() }));

import { saveTalismanToPhotoLibrary } from '../src/services/talismanImageService';

afterEach(() => vi.unstubAllGlobals());

describe('saved wallpaper downloads', () => {
  it('downloads the original image and removes the temporary link', async () => {
    const link = { href: '', download: '', click: vi.fn(), remove: vi.fn() };
    const appendChild = vi.fn();
    vi.stubGlobal('document', { createElement: () => link, body: { appendChild } });
    const uri = 'data:image/jpeg;base64,aW1hZ2U=';
    await saveTalismanToPhotoLibrary(uri);
    expect(link.href).toBe(uri);
    expect(link.download).toBe('talisman.jpg');
    expect(appendChild).toHaveBeenCalledWith(link);
    expect(link.click).toHaveBeenCalledOnce();
    expect(link.remove).toHaveBeenCalledOnce();
  });

  it('reports an unavailable saved image instead of downloading a broken file', async () => {
    await expect(saveTalismanToPhotoLibrary('file:///missing.jpg')).rejects.toThrow('저장된 이미지 파일을 찾을 수 없어요.');
  });
});
