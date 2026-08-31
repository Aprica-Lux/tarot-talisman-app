import { describe, expect, it, vi } from 'vitest';

vi.mock('react-native', () => ({ Platform: { OS: 'android' } }));

import {
  deleteTalismanAndInternalImage,
  deleteTalismansAndInternalImages,
} from '../src/services/talismanDeletionService';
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

  it('deletes multiple selected records while preserving unselected records', async () => {
    const records = new Map<string, TalismanRecord>([
      ['one', { ...talisman, id: 'one', imageUri: 'file:///documents/talismans/talisman_one.jpg' }],
      ['two', { ...talisman, id: 'two', imageUri: 'file:///documents/talismans/talisman_two.jpg' }],
      ['keep', { ...talisman, id: 'keep', imageUri: 'file:///documents/talismans/talisman_keep.jpg' }],
    ]);
    const deleteInternalImage = vi.fn().mockResolvedValue(undefined);

    const result = await deleteTalismansAndInternalImages(['one', 'two'], {
      getTalismanById: vi.fn(async (id) => records.get(id) ?? null),
      deleteTalisman: vi.fn(async (id) => records.delete(id)),
      deleteInternalImage,
    });

    expect(result).toEqual({ deletedIds: ['one', 'two'], failedIds: [] });
    expect([...records.keys()]).toEqual(['keep']);
    expect(deleteInternalImage).toHaveBeenCalledTimes(2);
  });

  it('continues a batch when one image deletion fails', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const records = new Map<string, TalismanRecord>([
      ['one', { ...talisman, id: 'one', imageUri: 'file:///documents/talismans/talisman_one.jpg' }],
      ['two', { ...talisman, id: 'two', imageUri: 'file:///documents/talismans/talisman_two.jpg' }],
    ]);
    const deleteInternalImage = vi.fn()
      .mockRejectedValueOnce(new Error('Missing file'))
      .mockResolvedValueOnce(undefined);

    const result = await deleteTalismansAndInternalImages(['one', 'two'], {
      getTalismanById: vi.fn(async (id) => records.get(id) ?? null),
      deleteTalisman: vi.fn(async (id) => records.delete(id)),
      deleteInternalImage,
    });

    expect(result).toEqual({ deletedIds: ['one', 'two'], failedIds: [] });
    expect(records.size).toBe(0);
    expect(deleteInternalImage).toHaveBeenCalledTimes(2);
  });
});
