import { describe, it, expect } from 'vitest';
import {
  DEFAULT_FILTER,
  RED_SUITS,
  BLACK_SUITS,
  isCardInFilter,
  normalizeFilter,
  filterCardCount,
} from './filter';

describe('filter', () => {
  it('デフォルトは全52枚', () => {
    expect(filterCardCount(DEFAULT_FILTER)).toBe(52);
  });

  it('色プリセット', () => {
    expect([...RED_SUITS].sort()).toEqual(['D', 'H']);
    expect([...BLACK_SUITS].sort()).toEqual(['C', 'S']);
  });

  it('isCardInFilter はマークとランク範囲の両方で判定', () => {
    const f = { suits: ['H'], rankMin: 5, rankMax: 10 } as const;
    expect(isCardInFilter({ suit: 'H', rank: 7 }, f)).toBe(true);
    expect(isCardInFilter({ suit: 'H', rank: 4 }, f)).toBe(false);
    expect(isCardInFilter({ suit: 'H', rank: 11 }, f)).toBe(false);
    expect(isCardInFilter({ suit: 'S', rank: 7 }, f)).toBe(false);
  });

  it('normalizeFilter は min/max を並べ替え、マークを SUITS 順に', () => {
    const f = normalizeFilter({ suits: ['C', 'S'], rankMin: 10, rankMax: 3 });
    expect(f.rankMin).toBe(3);
    expect(f.rankMax).toBe(10);
    expect(f.suits).toEqual(['S', 'C']); // SUITS 順
  });

  it('filterCardCount = マーク数 × ランク幅', () => {
    expect(filterCardCount({ suits: ['H', 'D'], rankMin: 1, rankMax: 7 })).toBe(14);
    expect(filterCardCount({ suits: ['S'], rankMin: 10, rankMax: 13 })).toBe(4);
  });
});
