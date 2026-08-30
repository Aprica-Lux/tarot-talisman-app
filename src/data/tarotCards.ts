import type { TarotCard, TarotCardId } from '../types/tarot';
import type { TarotCardNumber, ThemeId } from '../types/theme';

/**
 * The complete 22-card Major Arcana catalog. IDs deliberately mirror the
 * normalized asset basenames so metadata and the static image map cannot drift.
 */
export const tarotCards = [
  {
    id: 'major_00_fool',
    number: 0,
    nameKr: '바보',
    nameKo: '바보',
    nameEn: 'The Fool',
    recommendedThemes: ['success'],
    keywords: ['시작', '모험', '가능성'],
    available: true,
  },
  {
    id: 'major_01_magician',
    number: 1,
    nameKr: '마술사',
    nameKo: '마술사',
    nameEn: 'The Magician',
    recommendedThemes: ['success'],
    keywords: ['의지', '창조', '실행'],
    available: true,
  },
  {
    id: 'major_02_high_priestess',
    number: 2,
    nameKr: '여사제',
    nameKo: '여사제',
    nameEn: 'The High Priestess',
    recommendedThemes: ['healing'],
    keywords: ['직관', '내면', '고요'],
    available: true,
  },
  {
    id: 'major_03_empress',
    number: 3,
    nameKr: '여황제',
    nameKo: '여황제',
    nameEn: 'The Empress',
    recommendedThemes: ['wealth', 'love'],
    keywords: ['풍요', '성장', '돌봄'],
    available: true,
  },
  {
    id: 'major_04_emperor',
    number: 4,
    nameKr: '황제',
    nameKo: '황제',
    nameEn: 'The Emperor',
    recommendedThemes: ['wealth', 'success'],
    keywords: ['구조', '리더십', '안정'],
    available: true,
  },
  {
    id: 'major_05_hierophant',
    number: 5,
    nameKr: '교황',
    nameKo: '교황',
    nameEn: 'The Hierophant',
    recommendedThemes: ['success', 'healing'],
    keywords: ['지혜', '배움', '전통'],
    available: true,
  },
  {
    id: 'major_06_lovers',
    number: 6,
    nameKr: '연인',
    nameKo: '연인',
    nameEn: 'The Lovers',
    recommendedThemes: ['love'],
    keywords: ['사랑', '조화', '선택'],
    available: true,
  },
  {
    id: 'major_07_chariot',
    number: 7,
    nameKr: '전차',
    nameKo: '전차',
    nameEn: 'The Chariot',
    recommendedThemes: ['success'],
    keywords: ['추진력', '승리', '집중'],
    available: true,
  },
  {
    id: 'major_08_strength',
    number: 8,
    nameKr: '힘',
    nameKo: '힘',
    nameEn: 'Strength',
    recommendedThemes: ['success'],
    keywords: ['용기', '내면의 힘', '인내'],
    available: true,
  },
  {
    id: 'major_09_hermit',
    number: 9,
    nameKr: '은둔자',
    nameKo: '은둔자',
    nameEn: 'The Hermit',
    recommendedThemes: ['healing', 'success'],
    keywords: ['성찰', '지혜', '고요'],
    available: true,
  },
  {
    id: 'major_10_wheel_of_fortune',
    number: 10,
    nameKr: '운명의 수레바퀴',
    nameKo: '운명의 수레바퀴',
    nameEn: 'Wheel of Fortune',
    recommendedThemes: ['wealth'],
    keywords: ['전환', '기회', '순환'],
    available: true,
  },
  {
    id: 'major_11_justice',
    number: 11,
    nameKr: '정의',
    nameKo: '정의',
    nameEn: 'Justice',
    recommendedThemes: ['success', 'healing'],
    keywords: ['균형', '공정', '명료함'],
    available: true,
  },
  {
    id: 'major_12_hanged_man',
    number: 12,
    nameKr: '매달린 사람',
    nameKo: '매달린 사람',
    nameEn: 'The Hanged Man',
    recommendedThemes: ['healing'],
    keywords: ['관점', '멈춤', '수용'],
    available: true,
  },
  {
    id: 'major_13_death',
    number: 13,
    nameKr: '죽음',
    nameKo: '죽음',
    nameEn: 'Death',
    recommendedThemes: ['healing'],
    keywords: ['변화', '전환', '해방'],
    available: true,
  },
  {
    id: 'major_14_temperance',
    number: 14,
    nameKr: '절제',
    nameKo: '절제',
    nameEn: 'Temperance',
    recommendedThemes: ['healing'],
    keywords: ['조화', '회복', '절제'],
    available: true,
  },
  {
    id: 'major_15_devil',
    number: 15,
    nameKr: '악마',
    nameKo: '악마',
    nameEn: 'The Devil',
    recommendedThemes: ['wealth', 'love'],
    keywords: ['욕망', '경계', '해방'],
    available: true,
  },
  {
    id: 'major_16_tower',
    number: 16,
    nameKr: '탑',
    nameKo: '탑',
    nameEn: 'The Tower',
    recommendedThemes: ['success', 'healing'],
    keywords: ['돌파', '재구성', '진실'],
    available: true,
  },
  {
    id: 'major_17_star',
    number: 17,
    nameKr: '별',
    nameKo: '별',
    nameEn: 'The Star',
    recommendedThemes: ['healing', 'love'],
    keywords: ['희망', '치유', '영감'],
    available: true,
  },
  {
    id: 'major_18_moon',
    number: 18,
    nameKr: '달',
    nameKo: '달',
    nameEn: 'The Moon',
    recommendedThemes: ['healing', 'love'],
    keywords: ['감정', '꿈', '직관'],
    available: true,
  },
  {
    id: 'major_19_sun',
    number: 19,
    nameKr: '태양',
    nameKo: '태양',
    nameEn: 'The Sun',
    recommendedThemes: ['wealth', 'success'],
    keywords: ['기쁨', '활력', '성공'],
    available: true,
  },
  {
    id: 'major_20_judgement',
    number: 20,
    nameKr: '심판',
    nameKo: '심판',
    nameEn: 'Judgement',
    recommendedThemes: ['success', 'healing'],
    keywords: ['각성', '부름', '새로운 시작'],
    available: true,
  },
  {
    id: 'major_21_world',
    number: 21,
    nameKr: '세계',
    nameKo: '세계',
    nameEn: 'The World',
    recommendedThemes: ['success', 'wealth'],
    keywords: ['완성', '통합', '성취'],
    available: true,
  },
] as const satisfies readonly TarotCard[];

export const TAROT_CARDS = tarotCards;

export const tarotCardsById: Readonly<Record<TarotCardId, (typeof tarotCards)[number]>> = {
  major_00_fool: tarotCards[0],
  major_01_magician: tarotCards[1],
  major_02_high_priestess: tarotCards[2],
  major_03_empress: tarotCards[3],
  major_04_emperor: tarotCards[4],
  major_05_hierophant: tarotCards[5],
  major_06_lovers: tarotCards[6],
  major_07_chariot: tarotCards[7],
  major_08_strength: tarotCards[8],
  major_09_hermit: tarotCards[9],
  major_10_wheel_of_fortune: tarotCards[10],
  major_11_justice: tarotCards[11],
  major_12_hanged_man: tarotCards[12],
  major_13_death: tarotCards[13],
  major_14_temperance: tarotCards[14],
  major_15_devil: tarotCards[15],
  major_16_tower: tarotCards[16],
  major_17_star: tarotCards[17],
  major_18_moon: tarotCards[18],
  major_19_sun: tarotCards[19],
  major_20_judgement: tarotCards[20],
  major_21_world: tarotCards[21],
};

export const tarotCardsByNumber: Readonly<Record<TarotCardNumber, (typeof tarotCards)[number]>> = {
  0: tarotCards[0],
  1: tarotCards[1],
  2: tarotCards[2],
  3: tarotCards[3],
  4: tarotCards[4],
  5: tarotCards[5],
  6: tarotCards[6],
  7: tarotCards[7],
  8: tarotCards[8],
  9: tarotCards[9],
  10: tarotCards[10],
  11: tarotCards[11],
  12: tarotCards[12],
  13: tarotCards[13],
  14: tarotCards[14],
  15: tarotCards[15],
  16: tarotCards[16],
  17: tarotCards[17],
  18: tarotCards[18],
  19: tarotCards[19],
  20: tarotCards[20],
  21: tarotCards[21],
};

export function isTarotCardId(value: string): value is TarotCardId {
  return value in tarotCardsById;
}

export function getTarotCardById(id: string): (typeof tarotCards)[number] | undefined {
  return isTarotCardId(id) ? tarotCardsById[id] : undefined;
}

/** Short alias used by the create-flow screens. */
export const getCardById = getTarotCardById;

export function getTarotCardByNumber(number: number): (typeof tarotCards)[number] | undefined {
  return Number.isInteger(number) && number >= 0 && number <= 21
    ? tarotCardsByNumber[number as TarotCardNumber]
    : undefined;
}

export function getRecommendedTarotCards(themeId: ThemeId): readonly (typeof tarotCards)[number][] {
  return tarotCards.filter((card) => card.recommendedThemes.some((theme) => theme === themeId));
}
