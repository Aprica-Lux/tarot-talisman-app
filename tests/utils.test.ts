import { describe, expect, it } from 'vitest';

import {
  AFFIRMATION_FONT_RULES,
  MAX_AFFIRMATION_LENGTH,
  affirmationCanvasFontSize,
  affirmationFontSizeForLength,
  affirmationLength,
  affirmationLineHeight,
  estimateAffirmationCanvasLines,
  fitsAffirmationCanvas,
  getAffirmationFontMetrics,
  isAffirmationValid,
  normalizeAffirmation,
  validateAffirmation,
} from '../src/utils/affirmation';
import { formatLocalDate } from '../src/utils/date';
import { createId, createTalismanId } from '../src/utils/id';
import {
  deserializeTalismanRecord,
  getLatestTalisman,
  parseTalismanCollection,
  parseTalismanRecord,
  serializeTalismanCollection,
  serializeTalismanRecord,
  sortTalismansByCreatedAt,
  type TalismanRecord,
} from '../src/utils/serialization';

describe('affirmation utilities', () => {
  it('trims edges, normalizes line endings, and collapses repeated blank lines', () => {
    expect(
      normalizeAffirmation('  첫 줄\r\n\r\n\n  \r\n둘째 줄  '),
    ).toBe('첫 줄\n\n둘째 줄');
  });

  it.each([
    ['one character', '가', 1],
    ['two characters', '가나', 2],
    ['three characters', '가나다', 3],
    ['alphanumeric', 'A1b2', 4],
    ['near maximum', '가'.repeat(79), 79],
    ['maximum', '가'.repeat(MAX_AFFIRMATION_LENGTH), MAX_AFFIRMATION_LENGTH],
  ])('counts %s correctly', (_label, value, expectedLength) => {
    expect(affirmationLength(value)).toBe(expectedLength);
    expect(validateAffirmation(value).valid).toBe(true);
  });

  it('counts a surrogate-pair emoji as one character', () => {
    expect(affirmationLength('🌟')).toBe(1);
  });

  it('rejects whitespace-only and over-limit values', () => {
    expect(validateAffirmation(' \n\t ')).toEqual({
      valid: false,
      value: '',
      length: 0,
      reason: 'empty',
    });
    expect(validateAffirmation('가'.repeat(81))).toMatchObject({
      valid: false,
      length: 81,
      reason: 'too_long',
    });
    expect(isAffirmationValid('   ')).toBe(false);
    expect(isAffirmationValid('가'.repeat(80))).toBe(true);
    expect(isAffirmationValid('가'.repeat(81))).toBe(false);
  });

  it('uses the specified length bands and line-height ratio', () => {
    expect(affirmationFontSizeForLength(1)).toBe(23);
    expect(affirmationFontSizeForLength(2)).toBe(23);
    expect(affirmationFontSizeForLength(3)).toBe(23);
    expect(affirmationFontSizeForLength(35)).toBe(23);
    expect(affirmationFontSizeForLength(36)).toBe(21);
    expect(affirmationFontSizeForLength(50)).toBe(21);
    expect(affirmationFontSizeForLength(51)).toBe(19);
    expect(affirmationFontSizeForLength(65)).toBe(19);
    expect(affirmationFontSizeForLength(66)).toBe(17);
    expect(affirmationFontSizeForLength(80)).toBe(17);
    expect(affirmationFontSizeForLength(81)).toBe(16);
    expect(affirmationLineHeight(21)).toBeCloseTo(30.45);
    expect(getAffirmationFontMetrics('짧은 문장')).toEqual({
      fontSize: 23,
      lineHeight: 33.35,
    });
    expect(AFFIRMATION_FONT_RULES).toHaveLength(4);
  });

  it('rejects text that would exceed the fixed four-line wallpaper region', () => {
    expect(estimateAffirmationCanvasLines('가'.repeat(65))).toBe(4);
    expect(fitsAffirmationCanvas('가'.repeat(65))).toBe(true);
    expect(estimateAffirmationCanvasLines('가'.repeat(80))).toBe(5);
    expect(fitsAffirmationCanvas('가'.repeat(80))).toBe(false);
    expect(fitsAffirmationCanvas('A'.repeat(80))).toBe(true);
    expect(fitsAffirmationCanvas('첫 줄\n\n둘째 줄')).toBe(true);
    expect(affirmationCanvasFontSize('가'.repeat(35))).toBe(23);
    expect(affirmationCanvasFontSize('가'.repeat(65))).toBe(18);
  });

  it('preserves the font size for short manual lines and rejects five lines', () => {
    const text = '나는 풍요를 누립니다.\n매일 성장합니다.';
    expect(affirmationCanvasFontSize(text)).toBe(23);
    expect(estimateAffirmationCanvasLines(text, 23)).toBe(2);
    expect(affirmationLineHeight(affirmationCanvasFontSize(text))).toBeCloseTo(33.35);
    expect(fitsAffirmationCanvas('하나\n둘\n셋\n넷')).toBe(true);
    expect(fitsAffirmationCanvas('하나\n둘\n셋\n넷\n다섯')).toBe(false);
  });
});

describe('date and id utilities', () => {
  it('formats the local calendar date with zero padding', () => {
    const localDate = new Date(2025, 0, 7, 12, 34, 56);
    expect(formatLocalDate(localDate)).toBe('2025.01.07');
  });

  it('returns an empty display date for an invalid date', () => {
    expect(formatLocalDate(new Date(Number.NaN))).toBe('');
  });

  it('generates readable local ids with a stable prefix', () => {
    const id = createId('talisman');
    expect(id).toMatch(/^talisman_[a-z0-9]+_[a-z0-9]+$/);
    expect(createTalismanId()).toMatch(/^talisman_/);
  });
});

const validRecord = (overrides: Partial<TalismanRecord> = {}): TalismanRecord => ({
  id: 'talisman-1',
  storageVersion: 1,
  themeId: 'wealth',
  cardId: 'major_19_sun',
  affirmationText: '나는 풍요롭다.',
  memo: '메모',
  createdAt: '2025-01-01T00:00:00.000Z',
  displayDate: '2025.01.01',
  imageUri: 'file:///talisman-1.jpg',
  status: 'active',
  renderVersion: 1,
  ...overrides,
});

describe('talisman serialization guards', () => {
  it('round-trips valid records and normalizes affirmation text', () => {
    const encoded = serializeTalismanRecord(
      validRecord({ affirmationText: '  첫 줄\n\n\n둘째 줄  ' }),
    );
    expect(encoded).not.toBeNull();
    expect(deserializeTalismanRecord(encoded)).toMatchObject({
      affirmationText: '첫 줄\n\n둘째 줄',
      storageVersion: 1,
      renderVersion: 1,
    });
  });

  it('rejects unsupported versions, missing image URI, and malformed JSON', () => {
    expect(
      parseTalismanRecord(
        validRecord({ storageVersion: 2 as unknown as 1 }),
      ),
    ).toBeNull();
    expect(parseTalismanRecord(validRecord({ imageUri: '   ' }))).toBeNull();
    expect(parseTalismanRecord(validRecord({ affirmationText: '가'.repeat(81) }))).toBeNull();
    expect(serializeTalismanRecord({ nope: true })).toBeNull();
    expect(deserializeTalismanRecord('{not-json')).toBeNull();
  });

  it('skips only corrupt collection records and sorts newest first', () => {
    const raw = serializeTalismanCollection([
      validRecord({ id: 'old', createdAt: '2025-01-01T00:00:00.000Z' }),
      validRecord({ id: 'new', createdAt: '2025-02-01T00:00:00.000Z' }),
      { storageVersion: 1, id: 'missing-image' },
      validRecord({ id: 'achieved', status: 'achieved' }),
    ]);
    const records = parseTalismanCollection(raw);
    expect(records.map((record) => record.id)).toEqual(['new', 'old', 'achieved']);
  });

  it('rejects a collection with an unsupported envelope version', () => {
    expect(
      parseTalismanCollection(
        JSON.stringify({ storageVersion: 2, records: [validRecord()] }),
      ),
    ).toEqual([]);
    // Legacy raw arrays remain readable, but still validate each item.
    expect(parseTalismanCollection(JSON.stringify([validRecord()]))).toHaveLength(1);
  });

  it('selects the latest record without mutating the source array', () => {
    const values = [
      validRecord({ id: 'old', createdAt: '2025-01-01T00:00:00.000Z' }),
      validRecord({ id: 'new', createdAt: '2025-03-01T00:00:00.000Z' }),
    ];
    expect(getLatestTalisman(values)?.id).toBe('new');
    expect(sortTalismansByCreatedAt(values).map((record) => record.id)).toEqual([
      'new',
      'old',
    ]);
    expect(values.map((record) => record.id)).toEqual(['old', 'new']);
    expect(getLatestTalisman([])).toBeNull();
  });
});
