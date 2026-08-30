import AsyncStorage from '@react-native-async-storage/async-storage';

import { createTalismanId } from '../utils/id';
import { formatLocalDate } from '../utils/date';
import {
  createTalismanRecord,
  getLatestTalisman as getLatestTalismanFromList,
  parseTalismanCollection,
  serializeTalismanCollection,
  sortTalismansByCreatedAt,
  type TalismanCreationInput,
  type TalismanRecord,
  type TalismanStatus,
} from '../utils/serialization';

/** The only storage key used by the local archive. */
export const TALISMANS_STORAGE_KEY = '@tarot-talisman/talismans';
export const TALISMAN_STORAGE_KEY = TALISMANS_STORAGE_KEY;

/** Minimal AsyncStorage contract, kept injectable for tests and alternate runtimes. */
export interface StorageLike {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export type TalismanRepositoryOptions = {
  storage?: StorageLike;
  storageKey?: string;
  now?: () => Date;
  idFactory?: () => string;
};

function isStorageLike(value: unknown): value is StorageLike {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as StorageLike).getItem === 'function' &&
    typeof (value as StorageLike).setItem === 'function' &&
    typeof (value as StorageLike).removeItem === 'function'
  );
}

/**
 * AsyncStorage-backed archive repository.
 *
 * All records cross a defensive serialization boundary. A malformed JSON
 * payload, unsupported collection version, or individual invalid record is
 * treated as an empty/omitted value and never bubbles into the UI as a parse
 * exception. I/O failures are intentionally allowed to reject so callers can
 * show a retry/error state.
 */
export class TalismanRepository {
  private readonly storage: StorageLike;
  private readonly storageKey: string;
  private readonly now: () => Date;
  private readonly idFactory: () => string;

  constructor(options?: TalismanRepositoryOptions);
  constructor(storage: StorageLike, options?: Omit<TalismanRepositoryOptions, 'storage'>);
  constructor(
    optionsOrStorage: TalismanRepositoryOptions | StorageLike = {},
    overrides: Omit<TalismanRepositoryOptions, 'storage'> = {},
  ) {
    const options: TalismanRepositoryOptions = isStorageLike(optionsOrStorage)
      ? { ...overrides, storage: optionsOrStorage }
      : optionsOrStorage;

    this.storage = options.storage ?? (AsyncStorage as unknown as StorageLike);
    this.storageKey = options.storageKey ?? TALISMANS_STORAGE_KEY;
    this.now = options.now ?? (() => new Date());
    this.idFactory = options.idFactory ?? createTalismanId;
  }

  /** Return valid records newest first. Corrupt records are silently skipped. */
  async getAllTalismans(): Promise<TalismanRecord[]> {
    const raw = await this.storage.getItem(this.storageKey);
    return parseTalismanCollection(raw);
  }

  async getTalismanById(id: string): Promise<TalismanRecord | null> {
    if (typeof id !== 'string' || id.trim().length === 0) {
      return null;
    }

    const talismans = await this.getAllTalismans();
    return talismans.find((talisman) => talisman.id === id) ?? null;
  }

  /**
   * Create and persist one talisman. IDs and dates are supplied here rather
   * than by the UI so every creation path has the same defaults.
   */
  async createTalisman(
    input: TalismanCreationInput,
  ): Promise<TalismanRecord> {
    const now = this.now();
    const createdAt = input.createdAt ?? now.toISOString();
    const displayDate = input.displayDate ?? formatLocalDate(now);
    const id = input.id ?? this.idFactory();

    const record = createTalismanRecord({
      ...input,
      id,
      createdAt,
      displayDate,
      status: input.status ?? 'active',
    });

    const existing = await this.getAllTalismans();
    // A caller-supplied id can be useful for idempotent result-screen saves.
    // Replace that record instead of creating duplicate archive rows.
    const withoutSameId = existing.filter((item) => item.id !== record.id);
    await this.persist([record, ...withoutSameId]);
    return record;
  }

  async updateTalismanStatus(
    id: string,
    status: TalismanStatus,
  ): Promise<TalismanRecord | null> {
    if (
      typeof id !== 'string' ||
      id.trim().length === 0 ||
      (status !== 'active' && status !== 'achieved')
    ) {
      return null;
    }

    const talismans = await this.getAllTalismans();
    const index = talismans.findIndex((talisman) => talisman.id === id);
    if (index === -1) {
      return null;
    }

    const updated: TalismanRecord = { ...talismans[index], status };
    talismans[index] = updated;
    await this.persist(talismans);
    return updated;
  }

  async deleteTalisman(id: string): Promise<boolean> {
    if (typeof id !== 'string' || id.trim().length === 0) {
      return false;
    }

    const talismans = await this.getAllTalismans();
    const remaining = talismans.filter((talisman) => talisman.id !== id);
    if (remaining.length === talismans.length) {
      return false;
    }

    await this.persist(remaining);
    return true;
  }

  async getLatestTalisman(): Promise<TalismanRecord | null> {
    return getLatestTalismanFromList(await this.getAllTalismans());
  }

  /** Clear the archive. Primarily useful for an explicit user reset or tests. */
  async clear(): Promise<void> {
    await this.storage.removeItem(this.storageKey);
  }

  private async persist(values: readonly TalismanRecord[]): Promise<void> {
    await this.storage.setItem(
      this.storageKey,
      serializeTalismanCollection(sortTalismansByCreatedAt(values)),
    );
  }
}

/** Default app repository. Screens should use this facade, not AsyncStorage. */
export const talismanRepository = new TalismanRepository();

export const getAllTalismans = (): Promise<TalismanRecord[]> =>
  talismanRepository.getAllTalismans();

export const getTalismanById = (id: string): Promise<TalismanRecord | null> =>
  talismanRepository.getTalismanById(id);

export const createTalisman = (
  input: TalismanCreationInput,
): Promise<TalismanRecord> => talismanRepository.createTalisman(input);

export const updateTalismanStatus = (
  id: string,
  status: TalismanStatus,
): Promise<TalismanRecord | null> =>
  talismanRepository.updateTalismanStatus(id, status);

export const deleteTalisman = (id: string): Promise<boolean> =>
  talismanRepository.deleteTalisman(id);

export const getLatestTalisman = (): Promise<TalismanRecord | null> =>
  talismanRepository.getLatestTalisman();

export const getLatestStoredTalisman = getLatestTalisman;

export default talismanRepository;
