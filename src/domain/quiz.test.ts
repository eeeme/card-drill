import { describe, it, expect } from 'vitest';
import { DEFAULT_FILTER } from './filter';
import { toDrawnSet, countRemainingWhere } from './remaining';
import {
  suitQuestion,
  colorQuestion,
  rankAtLeastQuestion,
  rankAtMostQuestion,
  generateQuestion,
} from './quiz';
import { makeRng } from './deck';

describe('quiz questions', () => {
  it('マーク設問の述語', () => {
    const q = suitQuestion('H');
    expect(q.predicate({ suit: 'H', rank: 5 })).toBe(true);
    expect(q.predicate({ suit: 'S', rank: 5 })).toBe(false);
    expect(q.label).toContain('♥');
  });

  it('色設問の述語', () => {
    expect(colorQuestion('red').predicate({ suit: 'D', rank: 2 })).toBe(true);
    expect(colorQuestion('black').predicate({ suit: 'D', rank: 2 })).toBe(false);
  });

  it('ランク以上・以下の述語', () => {
    expect(rankAtLeastQuestion(10).predicate({ suit: 'S', rank: 11 })).toBe(true);
    expect(rankAtLeastQuestion(10).predicate({ suit: 'S', rank: 9 })).toBe(false);
    expect(rankAtMostQuestion(7).predicate({ suit: 'S', rank: 7 })).toBe(true);
    expect(rankAtMostQuestion(7).predicate({ suit: 'S', rank: 8 })).toBe(false);
  });

  it('生成した設問の答えは countRemainingWhere と整合する', () => {
    const rng = makeRng(123);
    const drawn = toDrawnSet([
      { suit: 'H', rank: 1 },
      { suit: 'H', rank: 2 },
      { suit: 'S', rank: 13 },
    ]);
    for (let i = 0; i < 20; i++) {
      const q = generateQuestion(DEFAULT_FILTER, rng);
      const answer = countRemainingWhere(DEFAULT_FILTER, drawn, q.predicate);
      expect(answer).toBeGreaterThanOrEqual(0);
      expect(answer).toBeLessThanOrEqual(52);
    }
  });

  it('1マークに絞ると色設問は出ない', () => {
    const filter = { suits: ['H'] as const, rankMin: 1, rankMax: 13 } as const;
    const rng = makeRng(1);
    for (let i = 0; i < 30; i++) {
      const q = generateQuestion(filter, rng);
      expect(q.kind).not.toBe('color');
    }
  });
});
