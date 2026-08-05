import { describe, it, expect } from 'vitest';
import { fullDeck } from './deck';
import { DEFAULT_FILTER } from './filter';
import { toDrawnSet, remainingCards } from './remaining';
import {
  probColor,
  probSuit,
  probRankAtLeast,
  probRankAtMost,
  currentRemaining,
  toPercent,
} from './probability';

describe('probability', () => {
  it('フルデッキでは赤=黒=1/2', () => {
    const rem = fullDeck();
    expect(probColor(rem, 'red').p).toBeCloseTo(0.5);
    expect(probColor(rem, 'black').p).toBeCloseTo(0.5);
  });

  it('各マークは 13/52', () => {
    const rem = fullDeck();
    const s = probSuit(rem, 'S');
    expect(s.favorable).toBe(13);
    expect(s.total).toBe(52);
    expect(s.p).toBeCloseTo(13 / 52);
  });

  it('ランク以上・以下', () => {
    const rem = fullDeck();
    // 10以上 = 10,J,Q,K = 4ランク×4マーク = 16
    expect(probRankAtLeast(rem, 10).favorable).toBe(16);
    // 7以下 = A..7 = 7ランク×4 = 28
    expect(probRankAtMost(rem, 7).favorable).toBe(28);
  });

  it('カードを出すと確率が動的に変わる', () => {
    // 赤を全部出したら赤の確率は0
    const drawn = toDrawnSet(fullDeck().filter((c) => c.suit === 'H' || c.suit === 'D'));
    const rem = currentRemaining(DEFAULT_FILTER, drawn);
    expect(rem).toHaveLength(26);
    expect(probColor(rem, 'red').p).toBe(0);
    expect(probColor(rem, 'black').p).toBe(1);
  });

  it('残0枚なら確率は0（ゼロ除算しない）', () => {
    const drawn = toDrawnSet(fullDeck());
    const rem = remainingCards(DEFAULT_FILTER, drawn);
    expect(rem).toHaveLength(0);
    expect(probColor(rem, 'red').p).toBe(0);
  });

  it('toPercent', () => {
    expect(toPercent({ favorable: 1, total: 4, p: 0.25 })).toBe('25%');
    expect(toPercent({ favorable: 1, total: 3, p: 1 / 3 }, 1)).toBe('33.3%');
  });
});
