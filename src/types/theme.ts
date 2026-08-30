/** The four intention themes supported by the MVP. */
export const THEME_IDS = ['wealth', 'love', 'success', 'healing'] as const;

export type ThemeId = (typeof THEME_IDS)[number];

/** A six-digit (or otherwise valid CSS-style) hexadecimal color. */
export type HexColor = `#${string}`;

export type ThemeColors = {
  /** The color at the top of the theme gradient. */
  readonly backgroundTop: HexColor;
  /** The color at the bottom of the theme gradient. */
  readonly backgroundBottom: HexColor;
  /** The main color used by the aura behind a card. */
  readonly auraPrimary: HexColor;
  /** A supporting aura color. */
  readonly auraSecondary: HexColor;
  /** Text color for the generated talisman composition. */
  readonly text: HexColor;
};

export type TarotCardNumber =
  | 0
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20
  | 21;

/** Data needed to render one of the four theme choices. */
export type TarotTheme = {
  readonly id: ThemeId;
  readonly nameKr: string;
  /** Korean-name alias retained for callers using the brief's original `nameKo`. */
  readonly nameKo?: string;
  readonly nameEn: string;
  /** Short palette label shown on a theme option card. */
  readonly subtitle: string;
  readonly description: string;
  readonly colors: ThemeColors;
  readonly representativeCardNumber: TarotCardNumber;
  /** Card numbers are used here so this file remains independent of card assets. */
  readonly recommendedCards: readonly TarotCardNumber[];
  readonly recommendedCardNumbers: readonly TarotCardNumber[];
  readonly keywords: readonly string[];
  readonly affirmationExample: string;
  /** Flattened color aliases make the theme convenient for simple renderers. */
  readonly backgroundTop: HexColor;
  readonly backgroundBottom: HexColor;
  readonly auraPrimary: HexColor;
  readonly auraSecondary: HexColor;
  readonly text: HexColor;
};

/** Alias used by some consumers that call the records `Theme`. */
export type Theme = TarotTheme;

/** Canonical name for a theme record used by the UI/data layer. */
export type ThemeDefinition = TarotTheme;
