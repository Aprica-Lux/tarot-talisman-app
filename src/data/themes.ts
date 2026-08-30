import type { TarotTheme } from '../types/theme';

const wealthColors = {
  backgroundTop: '#FFF6D9',
  backgroundBottom: '#F3C993',
  auraPrimary: '#F5C95C',
  auraSecondary: '#3C8A67',
  text: '#8A5731',
} as const;

const loveColors = {
  backgroundTop: '#FFF0E8',
  backgroundBottom: '#E9A38F',
  auraPrimary: '#E8B09F',
  auraSecondary: '#D96F82',
  text: '#A45658',
} as const;

const successColors = {
  backgroundTop: '#FFFDF1',
  backgroundBottom: '#F5D58C',
  auraPrimary: '#FFD85E',
  auraSecondary: '#FFFFFF',
  text: '#8C651F',
} as const;

const healingColors = {
  backgroundTop: '#F4FBFA',
  backgroundBottom: '#C6E5E5',
  auraPrimary: '#68C8D0',
  auraSecondary: '#D9DCE7',
  text: '#55757C',
} as const;

/**
 * The complete MVP theme catalog.
 *
 * Recommended cards intentionally store numbers, matching the brief and keeping
 * theme metadata independent from the runtime image map. The first card is the
 * representative card shown for that theme.
 */
export const themes = [
  {
    id: 'wealth',
    nameKr: '금전/풍요',
    nameKo: '금전/풍요',
    nameEn: 'Wealth & Abundance',
    subtitle: '골드 & 에메랄드 그린',
    description: '풍요, 따뜻함, 안정감',
    colors: wealthColors,
    representativeCardNumber: 19,
    recommendedCards: [19, 3, 10],
    recommendedCardNumbers: [19, 3, 10],
    keywords: ['풍요', '따뜻함', '안정감'],
    affirmationExample: '풍요의 흐름이 내 삶에 안정적으로 스며들고, 나는 감사함으로 그것을 받아들인다.',
    backgroundTop: wealthColors.backgroundTop,
    backgroundBottom: wealthColors.backgroundBottom,
    auraPrimary: wealthColors.auraPrimary,
    auraSecondary: wealthColors.auraSecondary,
    text: wealthColors.text,
  },
  {
    id: 'love',
    nameKr: '애정/관계',
    nameKo: '애정/관계',
    nameEn: 'Love & Relationships',
    subtitle: '로즈 골드 & 핑크/레드',
    description: '애정, 부드러움, 끌림',
    colors: loveColors,
    representativeCardNumber: 6,
    recommendedCards: [6, 17, 3],
    recommendedCardNumbers: [6, 17, 3],
    keywords: ['애정', '부드러움', '끌림'],
    affirmationExample: '나는 사랑과 존중을 자연스럽게 주고받으며, 따뜻한 인연 속에서 편안하게 빛난다.',
    backgroundTop: loveColors.backgroundTop,
    backgroundBottom: loveColors.backgroundBottom,
    auraPrimary: loveColors.auraPrimary,
    auraSecondary: loveColors.auraSecondary,
    text: loveColors.text,
  },
  {
    id: 'success',
    nameKr: '성공/지혜',
    nameKo: '성공/지혜',
    nameEn: 'Success & Wisdom',
    subtitle: '선샤인 옐로우 & 퓨어 화이트',
    description: '명료함, 자신감, 돌파',
    colors: successColors,
    representativeCardNumber: 1,
    recommendedCards: [1, 19, 7, 8],
    recommendedCardNumbers: [1, 19, 7, 8],
    keywords: ['명료함', '자신감', '돌파'],
    affirmationExample: '나는 분명한 의지와 지혜로 기회를 붙잡고, 원하는 길을 자신 있게 열어간다.',
    backgroundTop: successColors.backgroundTop,
    backgroundBottom: successColors.backgroundBottom,
    auraPrimary: successColors.auraPrimary,
    auraSecondary: successColors.auraSecondary,
    text: successColors.text,
  },
  {
    id: 'healing',
    nameKr: '치유/정화',
    nameKo: '치유/정화',
    nameEn: 'Healing & Cleansing',
    subtitle: '아쿠아 블루 & 오팔 실버',
    description: '정화, 안도, 호흡',
    colors: healingColors,
    representativeCardNumber: 17,
    recommendedCards: [17, 14, 2],
    recommendedCardNumbers: [17, 14, 2],
    keywords: ['정화', '안도', '호흡'],
    affirmationExample: '나는 지금 이 순간 깊이 정화되고, 맑고 평온한 마음으로 나 자신을 천천히 회복한다.',
    backgroundTop: healingColors.backgroundTop,
    backgroundBottom: healingColors.backgroundBottom,
    auraPrimary: healingColors.auraPrimary,
    auraSecondary: healingColors.auraSecondary,
    text: healingColors.text,
  },
] as const satisfies readonly TarotTheme[];

/** Upper-case alias for callers that prefer constants. */
export const THEMES = themes;
export const themeList = themes;

/** Lookup table for code that needs O(1) theme access. */
export const themesById: Readonly<Record<(typeof themes)[number]['id'], (typeof themes)[number]>> = {
  wealth: themes[0],
  love: themes[1],
  success: themes[2],
  healing: themes[3],
};

export function isThemeId(value: string): value is (typeof themes)[number]['id'] {
  return value in themesById;
}

export function getThemeById(id: string): (typeof themes)[number] | undefined {
  return isThemeId(id) ? themesById[id] : undefined;
}

export function getRecommendedCardNumbers(id: string): readonly number[] {
  return getThemeById(id)?.recommendedCards ?? [];
}
