import { cardAssets } from '@/assets/cardAssets';
import { tarotCards } from '@/data/tarotCards';
import type { TarotCardId, TarotCardWithAsset } from '@/types';

export const tarotCardsWithAssets: readonly TarotCardWithAsset[] = tarotCards.map((card) => ({
  ...card,
  image: cardAssets[card.id],
}));

const cardsById = new Map<TarotCardId, TarotCardWithAsset>(
  tarotCardsWithAssets.map((card) => [card.id, card]),
);

export function getResolvedCardById(id: string | undefined): TarotCardWithAsset | undefined {
  return id ? cardsById.get(id as TarotCardId) : undefined;
}
