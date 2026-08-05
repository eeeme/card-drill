// デッキ生成・シャッフル・出題枚数の切り出し。
import { type Card, SUITS, RANKS } from './card';
import { type RangeFilter, isCardInFilter, normalizeFilter } from './filter';

/** 標準52枚（SUITS×RANKS）。オプションでジョーカー+2枚は今は扱わない（型は52枚固定）。 */
export function fullDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ suit, rank });
    }
  }
  return deck;
}

/** 絞り込み後のデッキ（全量）。重複なし・フィルタ整合。 */
export function filteredDeck(filter: RangeFilter): Card[] {
  const f = normalizeFilter(filter);
  return fullDeck().filter((c) => isCardInFilter(c, f));
}

/** 決定的乱数（テスト・再現性のため seed 指定可）。mulberry32。 */
export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher–Yates。元配列は破壊しない。 */
export function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i]!;
    arr[i] = arr[j]!;
    arr[j] = tmp;
  }
  return arr;
}

/**
 * 出題シーケンスを作る。
 * filter で全量を絞り、シャッフルし、count 枚だけ取り出す。
 * count 未指定/超過時は全量。
 */
export function buildSequence(
  filter: RangeFilter,
  count: number | undefined,
  rng: () => number = Math.random,
): Card[] {
  const deck = shuffle(filteredDeck(filter), rng);
  if (count === undefined) return deck;
  const n = Math.max(0, Math.min(count, deck.length));
  return deck.slice(0, n);
}
