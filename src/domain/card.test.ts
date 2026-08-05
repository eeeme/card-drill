import { describe, it, expect } from 'vitest';
import {
  cardId,
  cardFromId,
  cardColor,
  suitColor,
  cardLabel,
  rankLabel,
  isRank,
  isSuit,
  type Card,
} from './card';

describe('card', () => {
  it('cardId と cardFromId は往復する', () => {
    const cards: Card[] = [
      { suit: 'S', rank: 1 },
      { suit: 'H', rank: 10 },
      { suit: 'D', rank: 13 },
      { suit: 'C', rank: 7 },
    ];
    for (const c of cards) {
      expect(cardFromId(cardId(c))).toEqual(c);
    }
  });

  it('色は ♥♦=red / ♠♣=black', () => {
    expect(suitColor('H')).toBe('red');
    expect(suitColor('D')).toBe('red');
    expect(suitColor('S')).toBe('black');
    expect(suitColor('C')).toBe('black');
    expect(cardColor({ suit: 'H', rank: 5 })).toBe('red');
  });

  it('ランクラベルは A/2../10/J/Q/K', () => {
    expect(rankLabel(1)).toBe('A');
    expect(rankLabel(10)).toBe('10');
    expect(rankLabel(11)).toBe('J');
    expect(rankLabel(12)).toBe('Q');
    expect(rankLabel(13)).toBe('K');
  });

  it('カードラベルはマーク記号＋ランク', () => {
    expect(cardLabel({ suit: 'H', rank: 1 })).toBe('♥A');
    expect(cardLabel({ suit: 'S', rank: 10 })).toBe('♠10');
  });

  it('型ガード', () => {
    expect(isRank(1)).toBe(true);
    expect(isRank(13)).toBe(true);
    expect(isRank(0)).toBe(false);
    expect(isRank(14)).toBe(false);
    expect(isRank(1.5)).toBe(false);
    expect(isSuit('S')).toBe(true);
    expect(isSuit('X')).toBe(false);
  });
});
