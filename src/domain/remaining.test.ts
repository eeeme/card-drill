import { describe, it, expect } from 'vitest';
import { type Card } from './card';
import { DEFAULT_FILTER, RED_SUITS } from './filter';
import { filteredDeck } from './deck';
import {
  toDrawnSet,
  isDrawn,
  remainingCards,
  drawnCards,
  remainingCount,
  countRemainingWhere,
  judgeSelection,
} from './remaining';

describe('remaining', () => {
  it('出た集合と残集合は全量を過不足なく分割する', () => {
    const all = filteredDeck(DEFAULT_FILTER);
    const drawnList = all.slice(0, 20);
    const drawn = toDrawnSet(drawnList);

    const rem = remainingCards(DEFAULT_FILTER, drawn);
    const out = drawnCards(DEFAULT_FILTER, drawn);

    expect(out).toHaveLength(20);
    expect(rem).toHaveLength(32);
    expect(remainingCount(DEFAULT_FILTER, drawn)).toBe(32);
    // 和集合が全量、積集合が空
    expect(rem.length + out.length).toBe(all.length);
  });

  it('isDrawn', () => {
    const drawn = toDrawnSet([{ suit: 'H', rank: 1 }]);
    expect(isDrawn({ suit: 'H', rank: 1 }, drawn)).toBe(true);
    expect(isDrawn({ suit: 'H', rank: 2 }, drawn)).toBe(false);
  });

  it('絞り込み範囲外のカードを出しても残量に影響しない', () => {
    const filter = { suits: RED_SUITS, rankMin: 1, rankMax: 7 } as const;
    const total = filteredDeck(filter).length; // 14
    // 範囲外（黒/8以上）を出す
    const drawn = toDrawnSet([
      { suit: 'S', rank: 1 },
      { suit: 'H', rank: 13 },
    ]);
    expect(remainingCount(filter, drawn)).toBe(total);
  });

  it('countRemainingWhere は述語一致の残枚数', () => {
    const filter = DEFAULT_FILTER;
    const drawn = toDrawnSet([
      { suit: 'H', rank: 1 },
      { suit: 'H', rank: 2 },
    ]);
    // ハートは13枚中2枚出たので残11
    expect(countRemainingWhere(filter, drawn, (c) => c.suit === 'H')).toBe(11);
  });

  describe('judgeSelection', () => {
    const answer: Card[] = [
      { suit: 'H', rank: 1 },
      { suit: 'S', rank: 5 },
      { suit: 'D', rank: 9 },
    ];

    it('完全一致で accuracy=1', () => {
      const j = judgeSelection(answer, answer);
      expect(j.correct).toHaveLength(3);
      expect(j.missed).toHaveLength(0);
      expect(j.wrong).toHaveLength(0);
      expect(j.accuracy).toBe(1);
    });

    it('見逃しと誤答を分類', () => {
      const selected: Card[] = [
        { suit: 'H', rank: 1 }, // 正解
        { suit: 'C', rank: 3 }, // 誤答
      ];
      const j = judgeSelection(answer, selected);
      expect(j.correct.map((c) => c.suit)).toEqual(['H']);
      expect(j.missed).toHaveLength(2);
      expect(j.wrong.map((c) => c.suit)).toEqual(['C']);
      expect(j.total).toBe(3);
      expect(j.accuracy).toBeCloseTo(1 / 3);
    });

    it('空の正解集合は accuracy=1', () => {
      expect(judgeSelection([], []).accuracy).toBe(1);
    });
  });
});
