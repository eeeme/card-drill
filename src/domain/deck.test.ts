import { describe, it, expect } from 'vitest';
import { cardId, RANKS, SUITS } from './card';
import { fullDeck, filteredDeck, buildSequence, shuffle, makeRng } from './deck';
import { DEFAULT_FILTER, RED_SUITS, filterCardCount } from './filter';

describe('deck', () => {
  it('標準デッキは52枚・重複なし', () => {
    const deck = fullDeck();
    expect(deck).toHaveLength(52);
    const ids = new Set(deck.map(cardId));
    expect(ids.size).toBe(52);
    expect(deck).toHaveLength(SUITS.length * RANKS.length);
  });

  it('絞り込み後のデッキは filterCardCount と一致し重複なし', () => {
    const filter = { suits: RED_SUITS, rankMin: 1, rankMax: 7 } as const;
    const deck = filteredDeck(filter);
    expect(deck).toHaveLength(filterCardCount(filter));
    expect(deck).toHaveLength(2 * 7);
    const ids = new Set(deck.map(cardId));
    expect(ids.size).toBe(deck.length);
    // 全カードがフィルタ内
    for (const c of deck) {
      expect(RED_SUITS).toContain(c.suit);
      expect(c.rank).toBeGreaterThanOrEqual(1);
      expect(c.rank).toBeLessThanOrEqual(7);
    }
  });

  it('shuffle は元配列を壊さず、同要素を保つ', () => {
    const deck = fullDeck();
    const rng = makeRng(42);
    const shuffled = shuffle(deck, rng);
    expect(shuffled).toHaveLength(deck.length);
    expect(new Set(shuffled.map(cardId))).toEqual(new Set(deck.map(cardId)));
    // 破壊していない（先頭が元のまま or 少なくとも参照が別）
    expect(shuffled).not.toBe(deck);
  });

  it('makeRng は seed が同じなら決定的', () => {
    const a = shuffle(fullDeck(), makeRng(7)).map(cardId);
    const b = shuffle(fullDeck(), makeRng(7)).map(cardId);
    expect(a).toEqual(b);
  });

  it('buildSequence は count 枚を返し、全量超過時は全量', () => {
    const seq = buildSequence(DEFAULT_FILTER, 10, makeRng(1));
    expect(seq).toHaveLength(10);
    const all = buildSequence(DEFAULT_FILTER, 999, makeRng(1));
    expect(all).toHaveLength(52);
    const undef = buildSequence(DEFAULT_FILTER, undefined, makeRng(1));
    expect(undef).toHaveLength(52);
    // 出題シーケンスにも重複なし
    expect(new Set(seq.map(cardId)).size).toBe(seq.length);
  });
});
