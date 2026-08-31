/**
 * Utilities shared by the intention form and the talisman canvas.
 *
 * The canvas intentionally uses the normalized value too. This prevents a
 * string with several empty lines from measuring differently in the form and
 * in the exported wallpaper.
 */

export const MAX_AFFIRMATION_LENGTH = 80;

export type AffirmationValidationReason = 'empty' | 'too_long';

export type AffirmationValidation =
  | {
      valid: true;
      value: string;
      length: number;
      reason?: undefined;
    }
  | {
      valid: false;
      value: string;
      length: number;
      reason: AffirmationValidationReason;
    };

/**
 * Normalize user-entered affirmation text without changing intentional
 * spacing inside a line. CRLF and CR are made platform independent, leading
 * and trailing whitespace is removed, and runs of blank lines become one
 * blank line.
 */
export function normalizeAffirmation(value: string | null | undefined): string {
  if (typeof value !== 'string') {
    return '';
  }

  return value
    .replace(/\r\n?/g, '\n')
    .trim()
    .replace(/\n[ \t]*(?:\n[ \t]*)+/g, '\n\n');
}

/** Count Unicode code points rather than UTF-16 code units. */
export function affirmationLength(value: string | null | undefined): number {
  return Array.from(normalizeAffirmation(value)).length;
}

/** Alias that reads naturally at call sites that already have normalized text. */
export const getAffirmationLength = affirmationLength;

/**
 * Validate the normalized affirmation used by the product flow.
 * Whitespace-only input is treated as empty and values over 80 characters are
 * rejected. The normalized value and count are returned so callers do not
 * need to repeat the work.
 */
export function validateAffirmation(
  value: string | null | undefined,
  maxLength: number = MAX_AFFIRMATION_LENGTH,
): AffirmationValidation {
  const normalized = normalizeAffirmation(value);
  const length = Array.from(normalized).length;

  if (length === 0) {
    return { valid: false, value: normalized, length, reason: 'empty' };
  }

  if (length > maxLength) {
    return { valid: false, value: normalized, length, reason: 'too_long' };
  }

  return { valid: true, value: normalized, length };
}

export function isAffirmationValid(
  value: string | null | undefined,
  maxLength: number = MAX_AFFIRMATION_LENGTH,
): boolean {
  return validateAffirmation(value, maxLength).valid;
}

export function isAffirmationWithinLimit(
  value: string | null | undefined,
  maxLength: number = MAX_AFFIRMATION_LENGTH,
): boolean {
  return affirmationLength(value) <= maxLength;
}

export const AFFIRMATION_FONT_RULES = [
  { maxLength: 35, fontSize: 23 },
  { maxLength: 50, fontSize: 21 },
  { maxLength: 65, fontSize: 19 },
  { maxLength: MAX_AFFIRMATION_LENGTH, fontSize: 17 },
] as const;

export const MIN_AFFIRMATION_FONT_SIZE = 16;
export const AFFIRMATION_LINE_HEIGHT_RATIO = 1.45;
export const MAX_AFFIRMATION_CANVAS_LINES = 4;

const AFFIRMATION_BOX_WIDTH = 360 * 0.82;
const AFFIRMATION_TRACKING_RATIO = 0.975;

function canvasCharacterUnits(character: string): number {
  if (/\s/u.test(character)) return 0.45;
  if ((character.codePointAt(0) ?? 0) <= 0xff) return 0.55;
  return 1;
}

export function estimateAffirmationCanvasLines(
  value: string,
  fontSize: number = MIN_AFFIRMATION_FONT_SIZE,
): number {
  const normalized = normalizeAffirmation(value);
  if (!normalized) return 0;
  const lineCapacity = AFFIRMATION_BOX_WIDTH / (fontSize * AFFIRMATION_TRACKING_RATIO);

  return normalized.split('\n').reduce((total, line) => {
    const units = Array.from(line).reduce(
      (lineTotal, character) => lineTotal + canvasCharacterUnits(character),
      0,
    );
    return total + Math.max(1, Math.ceil(units / lineCapacity));
  }, 0);
}

export function fitsAffirmationCanvas(value: string): boolean {
  return estimateAffirmationCanvasLines(value) <= MAX_AFFIRMATION_CANVAS_LINES;
}

export function affirmationCanvasFontSize(value: string): number {
  const initialSize = affirmationFontSizeForLength(value);
  for (let fontSize = initialSize; fontSize >= MIN_AFFIRMATION_FONT_SIZE; fontSize -= 1) {
    if (estimateAffirmationCanvasLines(value, fontSize) <= MAX_AFFIRMATION_CANVAS_LINES) {
      return fontSize;
    }
  }
  return MIN_AFFIRMATION_FONT_SIZE;
}

/** Pick the canvas font size from the specification's length bands. */
export function affirmationFontSizeForLength(value: string | number): number {
  const length =
    typeof value === 'number'
      ? Math.max(0, Math.floor(value))
      : affirmationLength(value);

  for (const rule of AFFIRMATION_FONT_RULES) {
    if (length <= rule.maxLength) {
      return rule.fontSize;
    }
  }

  // Validation normally prevents this path, but the minimum size is a safe
  // fallback for previews while a user is editing over-limit text.
  return MIN_AFFIRMATION_FONT_SIZE;
}

export const getAffirmationFontSize = affirmationFontSizeForLength;

export function affirmationLineHeight(fontSize: number): number {
  return fontSize * AFFIRMATION_LINE_HEIGHT_RATIO;
}

export const getAffirmationLineHeight = affirmationLineHeight;

export type AffirmationFontMetrics = {
  fontSize: number;
  lineHeight: number;
};

export function getAffirmationFontMetrics(
  value: string | number,
): AffirmationFontMetrics {
  const fontSize = affirmationFontSizeForLength(value);
  return { fontSize, lineHeight: affirmationLineHeight(fontSize) };
}
