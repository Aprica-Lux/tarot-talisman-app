import type { ImageSourcePropType } from 'react-native';

import type { TarotCardId } from '../types/tarot';
import type { TarotCardNumber } from '../types/theme';

/**
 * Static Metro-visible imports for every optimized card image.
 *
 * Keep each require literal: Metro cannot safely bundle a dynamically built
 * require path. The optimized JPGs are generated separately from the protected
 * source-assets/cards PNG originals.
 */
export const cardAssets: Readonly<Record<TarotCardId, ImageSourcePropType>> = {
  major_00_fool: require('../../assets/cards/major_00_fool.jpg'),
  major_01_magician: require('../../assets/cards/major_01_magician.jpg'),
  major_02_high_priestess: require('../../assets/cards/major_02_high_priestess.jpg'),
  major_03_empress: require('../../assets/cards/major_03_empress.jpg'),
  major_04_emperor: require('../../assets/cards/major_04_emperor.jpg'),
  major_05_hierophant: require('../../assets/cards/major_05_hierophant.jpg'),
  major_06_lovers: require('../../assets/cards/major_06_lovers.jpg'),
  major_07_chariot: require('../../assets/cards/major_07_chariot.jpg'),
  major_08_strength: require('../../assets/cards/major_08_strength.jpg'),
  major_09_hermit: require('../../assets/cards/major_09_hermit.jpg'),
  major_10_wheel_of_fortune: require('../../assets/cards/major_10_wheel_of_fortune.jpg'),
  major_11_justice: require('../../assets/cards/major_11_justice.jpg'),
  major_12_hanged_man: require('../../assets/cards/major_12_hanged_man.jpg'),
  major_13_death: require('../../assets/cards/major_13_death.jpg'),
  major_14_temperance: require('../../assets/cards/major_14_temperance.jpg'),
  major_15_devil: require('../../assets/cards/major_15_devil.jpg'),
  major_16_tower: require('../../assets/cards/major_16_tower.jpg'),
  major_17_star: require('../../assets/cards/major_17_star.jpg'),
  major_18_moon: require('../../assets/cards/major_18_moon.jpg'),
  major_19_sun: require('../../assets/cards/major_19_sun.jpg'),
  major_20_judgement: require('../../assets/cards/major_20_judgement.jpg'),
  major_21_world: require('../../assets/cards/major_21_world.jpg'),
};

/** Numeric lookup for grids and recommendation lists. */
export const cardAssetsByNumber: Readonly<Record<TarotCardNumber, ImageSourcePropType>> = {
  0: cardAssets.major_00_fool,
  1: cardAssets.major_01_magician,
  2: cardAssets.major_02_high_priestess,
  3: cardAssets.major_03_empress,
  4: cardAssets.major_04_emperor,
  5: cardAssets.major_05_hierophant,
  6: cardAssets.major_06_lovers,
  7: cardAssets.major_07_chariot,
  8: cardAssets.major_08_strength,
  9: cardAssets.major_09_hermit,
  10: cardAssets.major_10_wheel_of_fortune,
  11: cardAssets.major_11_justice,
  12: cardAssets.major_12_hanged_man,
  13: cardAssets.major_13_death,
  14: cardAssets.major_14_temperance,
  15: cardAssets.major_15_devil,
  16: cardAssets.major_16_tower,
  17: cardAssets.major_17_star,
  18: cardAssets.major_18_moon,
  19: cardAssets.major_19_sun,
  20: cardAssets.major_20_judgement,
  21: cardAssets.major_21_world,
};

/** Upper-case and descriptive aliases for existing callers. */
export const CARD_ASSETS = cardAssets;
export const tarotCardAssets = cardAssets;
export const tarotCardAssetsByNumber = cardAssetsByNumber;

export function getCardAsset(id: TarotCardId): ImageSourcePropType;
export function getCardAsset(number: TarotCardNumber): ImageSourcePropType;
export function getCardAsset(identifier: TarotCardId | TarotCardNumber): ImageSourcePropType {
  return typeof identifier === 'number' ? cardAssetsByNumber[identifier] : cardAssets[identifier];
}
