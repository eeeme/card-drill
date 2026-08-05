// 出題範囲の絞り込み。マーク単位／ランク範囲／枚数を共通で扱う。
import { type Card, type Suit, type Rank, SUITS, RANK_MIN, RANK_MAX, suitColor } from './card';

export interface RangeFilter {
  /** 対象マーク。空配列は「指定なし＝全マーク」と解釈しない。UI 側で最低1つを保証する。 */
  readonly suits: readonly Suit[];
  /** ランク下限（含む）。1..13 */
  readonly rankMin: Rank;
  /** ランク上限（含む）。1..13 */
  readonly rankMax: Rank;
}

export const DEFAULT_FILTER: RangeFilter = {
  suits: SUITS,
  rankMin: RANK_MIN,
  rankMax: RANK_MAX,
};

/** よく使う色プリセット。 */
export const RED_SUITS: readonly Suit[] = SUITS.filter((s) => suitColor(s) === 'red');
export const BLACK_SUITS: readonly Suit[] = SUITS.filter((s) => suitColor(s) === 'black');

export function isCardInFilter(card: Card, filter: RangeFilter): boolean {
  if (!filter.suits.includes(card.suit)) return false;
  return card.rank >= filter.rankMin && card.rank <= filter.rankMax;
}

export function normalizeFilter(filter: RangeFilter): RangeFilter {
  const lo = Math.min(filter.rankMin, filter.rankMax) as Rank;
  const hi = Math.max(filter.rankMin, filter.rankMax) as Rank;
  // マークは SUITS の並び順に正規化し重複除去。
  const suits = SUITS.filter((s) => filter.suits.includes(s));
  return { suits, rankMin: lo, rankMax: hi };
}

/** 絞り込み後の全量枚数（=グリッドで点灯しうる最大数）。 */
export function filterCardCount(filter: RangeFilter): number {
  const f = normalizeFilter(filter);
  const rankSpan = f.rankMax - f.rankMin + 1;
  return f.suits.length * rankSpan;
}
