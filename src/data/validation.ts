import { TAROT_CARD_IDS, TAROT_CARD_NUMBERS } from '../types/tarot';
import { THEME_IDS } from '../types/theme';
import type { TarotCard } from '../types/tarot';
import type { TarotTheme, ThemeId } from '../types/theme';

export type CatalogValidationResult = {
  readonly valid: boolean;
  readonly errors: readonly string[];
};

/**
 * Validate metadata without touching the filesystem or the React Native image
 * runtime. This is useful in unit tests and in CI checks for static catalogs.
 */
export function validateTarotCards(cards: readonly TarotCard[]): CatalogValidationResult {
  const errors: string[] = [];

  if (cards.length !== TAROT_CARD_NUMBERS.length) {
    errors.push(`expected ${TAROT_CARD_NUMBERS.length} tarot cards, received ${cards.length}`);
  }

  const ids = new Set<string>();
  const numbers = new Set<number>();
  for (const card of cards) {
    if (ids.has(card.id)) {
      errors.push(`duplicate tarot card id: ${card.id}`);
    }
    ids.add(card.id);

    if (numbers.has(card.number)) {
      errors.push(`duplicate tarot card number: ${card.number}`);
    }
    numbers.add(card.number);

    if (!card.nameKr.trim() || !card.nameEn.trim()) {
      errors.push(`card ${card.id} must have Korean and English names`);
    }
    if (card.keywords.length === 0) {
      errors.push(`card ${card.id} must have at least one keyword`);
    }
    if (card.recommendedThemes.length === 0) {
      errors.push(`card ${card.id} must recommend at least one theme`);
    }
    for (const themeId of card.recommendedThemes) {
      if (!THEME_IDS.includes(themeId)) {
        errors.push(`card ${card.id} references unknown theme: ${themeId}`);
      }
    }
  }

  for (const number of TAROT_CARD_NUMBERS) {
    const expectedId = TAROT_CARD_IDS[number];
    const card = cards.find((candidate) => candidate.number === number);
    if (!card) {
      errors.push(`missing tarot card number: ${number}`);
    } else if (card.id !== expectedId) {
      errors.push(`card ${number} should use id ${expectedId}, received ${card.id}`);
    }
  }

  return { valid: errors.length === 0, errors };
}

/** Validate the four theme records and their representative-card invariant. */
export function validateThemes(themes: readonly TarotTheme[]): CatalogValidationResult {
  const errors: string[] = [];

  if (themes.length !== THEME_IDS.length) {
    errors.push(`expected ${THEME_IDS.length} themes, received ${themes.length}`);
  }

  const ids = new Set<ThemeId>();
  for (const theme of themes) {
    if (ids.has(theme.id)) {
      errors.push(`duplicate theme id: ${theme.id}`);
    }
    ids.add(theme.id);

    if (!theme.nameKr.trim() || !theme.nameEn.trim()) {
      errors.push(`theme ${theme.id} must have Korean and English names`);
    }
    if (theme.keywords.length === 0) {
      errors.push(`theme ${theme.id} must have at least one keyword`);
    }
    if (theme.recommendedCards.length === 0) {
      errors.push(`theme ${theme.id} must recommend at least one card`);
    }
    if (theme.recommendedCards[0] !== theme.representativeCardNumber) {
      errors.push(`theme ${theme.id} must place its representative card first`);
    }
    for (const number of theme.recommendedCards) {
      if (!TAROT_CARD_NUMBERS.includes(number)) {
        errors.push(`theme ${theme.id} references unknown card number: ${number}`);
      }
    }
  }

  for (const id of THEME_IDS) {
    if (!ids.has(id)) {
      errors.push(`missing theme id: ${id}`);
    }
  }

  return { valid: errors.length === 0, errors };
}

/** Validate both catalogs and, when supplied, the IDs exposed by an asset map. */
export function validateStaticCatalog(
  cards: readonly TarotCard[],
  themes: readonly TarotTheme[],
  assetIds?: readonly string[],
): CatalogValidationResult {
  const result = [validateTarotCards(cards), validateThemes(themes)];
  const errors = result.flatMap((validation) => validation.errors);

  if (assetIds) {
    const expectedIds = [...TAROT_CARD_IDS];
    const actualIds = [...assetIds];
    if (expectedIds.length !== actualIds.length) {
      errors.push(`expected ${expectedIds.length} card assets, received ${actualIds.length}`);
    }
    for (const id of expectedIds) {
      if (!actualIds.includes(id)) {
        errors.push(`missing card asset: ${id}`);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}
