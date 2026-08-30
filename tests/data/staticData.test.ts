import { describe, expect, it } from 'vitest';

import { tarotCards } from '../../src/data/tarotCards';
import { themes } from '../../src/data/themes';
import { validateStaticCatalog } from '../../src/data/validation';

describe('static tarot and theme catalogs', () => {
  it('contains the complete 22-card and four-theme catalogs', () => {
    const result = validateStaticCatalog(tarotCards, themes);

    expect(result).toEqual({ valid: true, errors: [] });
    expect(tarotCards).toHaveLength(22);
    expect(themes).toHaveLength(4);
  });

  it('keeps the corrected card names and numbers', () => {
    expect(tarotCards[8]).toMatchObject({ number: 8, nameEn: 'Strength', nameKr: '힘' });
    expect(tarotCards[11]).toMatchObject({ number: 11, nameEn: 'Justice', nameKr: '정의' });
    expect(tarotCards[2].id).toBe('major_02_high_priestess');
    expect(tarotCards[10].id).toBe('major_10_wheel_of_fortune');
    expect(tarotCards[20].id).toBe('major_20_judgement');
  });

  it('keeps the brief recommendation order and representative cards', () => {
    expect(themes.map((theme) => [theme.id, theme.recommendedCards])).toEqual([
      ['wealth', [19, 3, 10]],
      ['love', [6, 17, 3]],
      ['success', [1, 19, 7, 8]],
      ['healing', [17, 14, 2]],
    ]);
    expect(themes.map((theme) => theme.representativeCardNumber)).toEqual([19, 6, 1, 17]);
  });
});
