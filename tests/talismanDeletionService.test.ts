import { describe, expect, it, vi } from 'vitest';

vi.mock('react-native', () => ({ Platform: { OS: 'android' } }));

import { deleteTalismanAndInternalImage } from '../src/services/talismanDeletionService';
import type { TalismanRecord } from '../src/utils/serialization';

const talisman: TalismanRecord = {
  id: 'talisman-1',
  storageVersion: 1,
  themeId: 'healing',
  cardId: 'major_17_star',
  affirmationText: '나는 차분하게 나아간다.',
  createdAt: '2025-01-01T00:00:00.000Z',
  displayDate: '2025.01.01',
  imageUri: 'file:///documents/talismans/talisman_talisman-1.jpg',
  status: 'active',
  renderVersion: 1,
};

describe('talisman deletion service', () => {
  it('deletes the stored record before deleting its internal image', async () => {
    const calls: string[] = [];
    const deleted = await deleteTalismanAndInternalImage(talisman.id, {
      getTalismanById: vi.fn().mockResolvedValue(talisman),
      deleteTalisman: vi.fn(async () => { calls.push('record'); return true; }),
      deleteInternalImage: vi.fn(async () => { calls.push('image'); }),
    });

    expect(deleted).toBe(true);
    expect(calls).toEqual(['record', 'image']);
  });

  it('keeps the record deleted when the image file is already missing or cannot be deleted', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const deleteInternalImage = vi.fn().mockRejectedValue(new Error('File not found'));

    await expect(deleteTalismanAndInternalImage(talisman.id, {
      getTalismanById: vi.fn().mockResolvedValue(talisman),
      deleteTalisman: vi.fn().mockResolvedValue(true),
      deleteInternalImage,
    })).resolves.toBe(true);
    expect(deleteInternalImage).toHaveBeenCalledWith(talisman.imageUri);
  });
});
