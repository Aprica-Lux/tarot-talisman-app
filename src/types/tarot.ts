import type { ImageSourcePropType } from 'react-native';

import type { ThemeId } from './theme';

/** Stable IDs for the bundled major-arcana assets. */
export const TAROT_CARD_IDS = [
  'major_00_fool',
  'major_01_magician',
  'major_02_high_priestess',
  'major_03_empress',
  'major_04_emperor',
  'major_05_hierophant',
  'major_06_lovers',
  'major_07_chariot',
  'major_08_strength',
  'major_09_hermit',
  'major_10_wheel_of_fortune',
  'major_11_justice',
  'major_12_hanged_man',
  'major_13_death',
  'major_14_temperance',
  'major_15_devil',
  'major_16_tower',
  'major_17_star',
  'major_18_moon',
  'major_19_sun',
  'major_20_judgement',
  'major_21_world',
] as const;

export type TarotCardId = (typeof TAROT_CARD_IDS)[number];

/** All major-arcana numbers, in display order. */
export const TAROT_CARD_NUMBERS = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
] as const;

/** A static major-arcana definition. Images are kept in the separate asset map. */
export type TarotCard = {
  readonly id: TarotCardId;
  readonly number: (typeof TAROT_CARD_NUMBERS)[number];
  readonly nameKr: string;
  /** Korean-name alias retained for callers using the brief's original `nameKo`. */
  readonly nameKo?: string;
  readonly nameEn: string;
  readonly recommendedThemes: readonly ThemeId[];
  readonly keywords: readonly string[];
  readonly available: boolean;
  /** Optional compatibility field for callers that compose data with an asset. */
  readonly image?: ImageSourcePropType;
};

/** Add a card image to a data definition without changing its stable metadata. */
export type TarotCardWithAsset = TarotCard & {
  readonly image: ImageSourcePropType;
};
