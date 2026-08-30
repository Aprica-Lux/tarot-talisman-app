import { normalizeAffirmation, validateAffirmation } from './affirmation';
import { THEME_IDS } from '../types';
import type { TalismanStatus, ThemeId } from '../types';

export const TALISMAN_STORAGE_VERSION = 1 as const;
export const TALISMAN_RENDER_VERSION = 1 as const;

export type { TalismanStatus, ThemeId };

/**
 * A local copy of the v0.1 model. It is deliberately structural so it can be
 * passed to/from the eventual shared `src/types` model without a runtime
 * dependency on app code.
 */
export type TalismanRecord = {
  id: string;
  storageVersion: typeof TALISMAN_STORAGE_VERSION;
  themeId: ThemeId;
  cardId: string;
  affirmationText: string;
  memo?: string;
  createdAt: string;
  displayDate: string;
  imageUri: string;
  status: TalismanStatus;
  renderVersion: typeof TALISMAN_RENDER_VERSION;
};

/** Alias matching the product brief's model name. */
export type Talisman = TalismanRecord;

export type TalismanCreationInput = {
  themeId: ThemeId;
  cardId: string;
  affirmationText: string;
  memo?: string;
  imageUri: string;
  id?: string;
  createdAt?: string;
  displayDate?: string;
  status?: TalismanStatus;
  storageVersion?: typeof TALISMAN_STORAGE_VERSION;
  renderVersion?: typeof TALISMAN_RENDER_VERSION;
};

const DISPLAY_DATE_PATTERN = /^\d{4}\.\d{2}\.\d{2}$/;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && THEME_IDS.includes(value as ThemeId);
}

function isStatus(value: unknown): value is TalismanStatus {
  return value === 'active' || value === 'achieved';
}

function isValidDateString(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    Number.isFinite(Date.parse(value))
  );
}

function isValidDisplayDate(value: unknown): value is string {
  if (typeof value !== 'string' || !DISPLAY_DATE_PATTERN.test(value)) {
    return false;
  }

  const [yearText, monthText, dayText] = value.split('.');
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

/**
 * Parse and validate one unknown value from storage. Invalid values return
 * null instead of throwing, allowing callers to skip one corrupted record.
 * Affirmations are normalized during this boundary conversion.
 */
export function parseTalismanRecord(value: unknown): TalismanRecord | null {
  if (!isObject(value)) {
    return null;
  }

  if (
    value.storageVersion !== TALISMAN_STORAGE_VERSION ||
    value.renderVersion !== TALISMAN_RENDER_VERSION ||
    !isNonEmptyString(value.id) ||
    !isThemeId(value.themeId) ||
    !isNonEmptyString(value.cardId) ||
    !isNonEmptyString(value.imageUri) ||
    !isValidDateString(value.createdAt) ||
    !isValidDisplayDate(value.displayDate) ||
    !isStatus(value.status)
  ) {
    return null;
  }

  if (typeof value.affirmationText !== 'string') {
    return null;
  }

  const affirmation = validateAffirmation(value.affirmationText);
  if (!affirmation.valid) {
    return null;
  }

  if (
    value.memo !== undefined &&
    (typeof value.memo !== 'string' || Array.from(value.memo).length > 200)
  ) {
    return null;
  }

  const memo = typeof value.memo === 'string' ? value.memo : undefined;
  return {
    id: value.id.trim(),
    storageVersion: TALISMAN_STORAGE_VERSION,
    themeId: value.themeId,
    cardId: value.cardId.trim(),
    affirmationText: affirmation.value,
    ...(memo === undefined ? {} : { memo }),
    createdAt: value.createdAt,
    displayDate: value.displayDate,
    imageUri: value.imageUri.trim(),
    status: value.status,
    renderVersion: TALISMAN_RENDER_VERSION,
  };
}

export function isTalismanRecord(value: unknown): value is TalismanRecord {
  return parseTalismanRecord(value) !== null;
}

/** Alias for consumers that use the product model name. */
export const isTalisman = isTalismanRecord;

/**
 * Build a canonical record from creation input. This function is pure and
 * throws a descriptive TypeError for invalid app-generated data. Storage
 * parsing uses `parseTalismanRecord` and never throws.
 */
export function createTalismanRecord(
  input: TalismanCreationInput,
): TalismanRecord {
  const record = {
    id: input.id,
    storageVersion: input.storageVersion ?? TALISMAN_STORAGE_VERSION,
    themeId: input.themeId,
    cardId: input.cardId,
    affirmationText: normalizeAffirmation(input.affirmationText),
    ...(input.memo === undefined ? {} : { memo: input.memo }),
    createdAt: input.createdAt,
    displayDate: input.displayDate,
    imageUri: input.imageUri,
    status: input.status ?? 'active',
    renderVersion: input.renderVersion ?? TALISMAN_RENDER_VERSION,
  };

  const parsed = parseTalismanRecord(record);
  if (!parsed) {
    throw new TypeError('Invalid talisman data');
  }
  return parsed;
}

/** Serialize one record, returning null rather than throwing for bad input. */
export function serializeTalismanRecord(value: unknown): string | null {
  const record = parseTalismanRecord(value);
  if (!record) {
    return null;
  }

  try {
    return JSON.stringify(record);
  } catch {
    return null;
  }
}

export const serializeTalisman = serializeTalismanRecord;

/** Deserialize one JSON record defensively. */
export function deserializeTalismanRecord(
  raw: string | null | undefined,
): TalismanRecord | null {
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    return null;
  }

  try {
    return parseTalismanRecord(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

export const deserializeTalisman = deserializeTalismanRecord;

type TalismanCollectionEnvelope = {
  storageVersion: typeof TALISMAN_STORAGE_VERSION;
  records: TalismanRecord[];
};

function isCollectionEnvelope(value: unknown): value is TalismanCollectionEnvelope {
  return (
    isObject(value) &&
    value.storageVersion === TALISMAN_STORAGE_VERSION &&
    Array.isArray(value.records)
  );
}

/**
 * Read an archive payload. The canonical shape is versioned, while a raw
 * array is accepted for a one-way compatibility migration from an early MVP
 * prototype. Every record still has to pass its own version and field checks.
 */
export function parseTalismanCollection(raw: string | null | undefined): TalismanRecord[] {
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    let candidates: unknown[];

    if (Array.isArray(parsed)) {
      candidates = parsed;
    } else if (isCollectionEnvelope(parsed)) {
      candidates = parsed.records;
    } else if (
      isObject(parsed) &&
      parsed.version === TALISMAN_STORAGE_VERSION &&
      Array.isArray(parsed.items)
    ) {
      // Accept the short `{ version, items }` envelope used by a few early
      // prototypes; new writes always use the explicit canonical envelope.
      candidates = parsed.items;
    } else if (
      isObject(parsed) &&
      parsed.storageVersion === TALISMAN_STORAGE_VERSION &&
      Array.isArray(parsed.talismans)
    ) {
      candidates = parsed.talismans;
    } else {
      return [];
    }

    return sortTalismansByCreatedAt(
      candidates
        .map((candidate) => parseTalismanRecord(candidate))
        .filter((candidate): candidate is TalismanRecord => candidate !== null),
    );
  } catch {
    return [];
  }
}

export const parseStoredTalismans = parseTalismanCollection;

export function serializeTalismanCollection(
  values: readonly unknown[],
): string {
  const records = values
    .map((value) => parseTalismanRecord(value))
    .filter((value): value is TalismanRecord => value !== null);
  const envelope: TalismanCollectionEnvelope = {
    storageVersion: TALISMAN_STORAGE_VERSION,
    records,
  };

  // The envelope contains only validated JSON-compatible fields, but retain a
  // defensive fallback in case this code is later extended with a new field.
  try {
    return JSON.stringify(envelope);
  } catch {
    return JSON.stringify({
      storageVersion: TALISMAN_STORAGE_VERSION,
      records: [],
    });
  }
}

export const serializeTalismans = serializeTalismanCollection;

/** Sort newest first while preserving insertion order for equal timestamps. */
export function sortTalismansByCreatedAt(
  values: readonly TalismanRecord[],
): TalismanRecord[] {
  return values
    .map((value, index) => ({ value, index }))
    .sort((left, right) => {
      const rightTime = Date.parse(right.value.createdAt);
      const leftTime = Date.parse(left.value.createdAt);
      if (rightTime !== leftTime) {
        return rightTime - leftTime;
      }
      return left.index - right.index;
    })
    .map(({ value }) => value);
}

export const sortTalismansNewestFirst = sortTalismansByCreatedAt;

export function getLatestTalisman(
  values: readonly TalismanRecord[],
): TalismanRecord | null {
  return sortTalismansByCreatedAt(values)[0] ?? null;
}

export const selectLatestTalisman = getLatestTalisman;
