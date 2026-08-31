import { describe, expect, it } from 'vitest';

import {
  TalismanRepository,
  type StorageLike,
} from '../src/repositories/talismanRepository';

class MemoryStorage implements StorageLike {
  private readonly values = new Map<string, string>();

  async getItem(key: string): Promise<string | null> {
    return this.values.get(key) ?? null;
  }

  async setItem(key: string, value: string): Promise<void> {
    this.values.set(key, value);
  }

  async removeItem(key: string): Promise<void> {
    this.values.delete(key);
  }

  seed(key: string, value: string): void {
    this.values.set(key, value);
  }
}

const STORAGE_KEY = '@test/talismans';

const createRepository = () => {
  const storage = new MemoryStorage();
  let id = 0;
  let now = new Date('2025-01-01T00:00:00.000Z');
  const repository = new TalismanRepository({
    storage,
    storageKey: STORAGE_KEY,
    now: () => now,
    idFactory: () => `talisman-${++id}`,
  });
  return {
    storage,
    repository,
    advanceTo(value: string) {
      now = new Date(value);
    },
  };
};

const input = (affirmationText = '나는 차분하게 나아간다.') => ({
  themeId: 'healing' as const,
  cardId: 'major_17_star',
  affirmationText,
  memo: '테스트 메모',
  imageUri: 'file:///cache/talisman.jpg',
});

describe('TalismanRepository', () => {
  it('creates, persists, and returns records newest first', async () => {
    const { repository, storage, advanceTo } = createRepository();
    const first = await repository.createTalisman(input('첫 번째'));
    advanceTo('2025-01-02T00:00:00.000Z');
    const second = await repository.createTalisman(input('두 번째'));

    expect(first.id).toBe('talisman-1');
    expect(second.displayDate).toBe('2025.01.02');
    expect(await repository.getAllTalismans()).toEqual([second, first]);
    expect(await repository.getLatestTalisman()).toEqual(second);
    expect(await storage.getItem(STORAGE_KEY)).toContain('storageVersion');
  });

  it('skips malformed JSON and corrupt records without throwing', async () => {
    const { repository, storage } = createRepository();
    storage.seed(STORAGE_KEY, '{bad json');
    await expect(repository.getAllTalismans()).resolves.toEqual([]);

    storage.seed(
      STORAGE_KEY,
      JSON.stringify({
        storageVersion: 1,
        records: [
          {
            storageVersion: 1,
            renderVersion: 1,
            id: 'missing-uri',
            themeId: 'wealth',
            cardId: 'major_19_sun',
            affirmationText: '유효해 보이지만 이미지가 없음',
            createdAt: '2025-01-01T00:00:00.000Z',
            displayDate: '2025.01.01',
            status: 'active',
          },
          {
            storageVersion: 1,
            renderVersion: 1,
            id: 'valid',
            themeId: 'wealth',
            cardId: 'major_19_sun',
            affirmationText: '정상 데이터',
            createdAt: '2025-01-01T00:00:00.000Z',
            displayDate: '2025.01.01',
            imageUri: 'file:///valid.jpg',
            status: 'active',
          },
        ],
      }),
    );
    await expect(repository.getAllTalismans()).resolves.toHaveLength(1);
    await expect(repository.getTalismanById('missing-uri')).resolves.toBeNull();
  });

  it('updates status and keeps the change after a fresh repository instance', async () => {
    const { repository, storage } = createRepository();
    const created = await repository.createTalisman(input());
    const updated = await repository.updateTalismanStatus(created.id, 'achieved');

    expect(updated).toMatchObject({ id: created.id, status: 'achieved' });
    expect(await repository.getTalismanById(created.id)).toMatchObject({
      status: 'achieved',
    });

    const fresh = new TalismanRepository({ storage, storageKey: STORAGE_KEY });
    await expect(fresh.getTalismanById(created.id)).resolves.toMatchObject({
      status: 'achieved',
    });
    await expect(repository.updateTalismanStatus('does-not-exist', 'active')).resolves.toBeNull();
  });

  it('deletes existing records persistently and reports whether a record existed', async () => {
    const { repository, storage } = createRepository();
    const created = await repository.createTalisman(input());
    await expect(repository.deleteTalisman(created.id)).resolves.toBe(true);
    await expect(repository.getAllTalismans()).resolves.toEqual([]);
    const fresh = new TalismanRepository({ storage, storageKey: STORAGE_KEY });
    await expect(fresh.getTalismanById(created.id)).resolves.toBeNull();
    await expect(repository.deleteTalisman(created.id)).resolves.toBe(false);
  });

  it('replaces a record when the caller supplies an existing id', async () => {
    const { repository } = createRepository();
    const created = await repository.createTalisman(input('기존 문구'));
    const replacement = await repository.createTalisman({
      ...input('새 문구'),
      id: created.id,
    });

    expect(replacement.id).toBe(created.id);
    const records = await repository.getAllTalismans();
    expect(records).toHaveLength(1);
    expect(records[0].affirmationText).toBe('새 문구');
  });

  it('clears the archive explicitly', async () => {
    const { repository } = createRepository();
    await repository.createTalisman(input());
    await repository.clear();
    await expect(repository.getAllTalismans()).resolves.toEqual([]);
  });

  it('accepts an injected storage as the first constructor argument', async () => {
    const storage = new MemoryStorage();
    const repository = new TalismanRepository(storage, {
      storageKey: STORAGE_KEY,
      idFactory: () => 'injected-id',
      now: () => new Date('2025-04-05T00:00:00.000Z'),
    });
    const created = await repository.createTalisman(input());
    expect(created.id).toBe('injected-id');
    expect(created.displayDate).toBe('2025.04.05');
  });
});
