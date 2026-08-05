// 確率計算。残カードから次の1枚が条件を満たす確率を動的に出す。
import { type Card, type Suit, type Rank, type Color, cardColor } from './card';
import { type RangeFilter } from './filter';
import { type DrawnSet, remainingCards } from './remaining';

export interface Probability {
  readonly favorable: number; // 条件一致の残枚数
  readonly total: number; // 残総枚数
  readonly p: number; // 0..1（total=0 なら 0）
}

function ratio(favorable: number, total: number): Probability {
  return { favorable, total, p: total === 0 ? 0 : favorable / total };
}

export function probabilityWhere(
  remaining: readonly Card[],
  predicate: (card: Card) => boolean,
): Probability {
  const favorable = remaining.filter(predicate).length;
  return ratio(favorable, remaining.length);
}

export function probColor(remaining: readonly Card[], color: Color): Probability {
  return probabilityWhere(remaining, (c) => cardColor(c) === color);
}

export function probSuit(remaining: readonly Card[], suit: Suit): Probability {
  return probabilityWhere(remaining, (c) => c.suit === suit);
}

/** 指定ランク「以上」。 */
export function probRankAtLeast(remaining: readonly Card[], rank: Rank): Probability {
  return probabilityWhere(remaining, (c) => c.rank >= rank);
}

/** 指定ランク「以下」。 */
export function probRankAtMost(remaining: readonly Card[], rank: Rank): Probability {
  return probabilityWhere(remaining, (c) => c.rank <= rank);
}

/** 現在の残カードを算出して確率計算に渡すためのヘルパ。 */
export function currentRemaining(filter: RangeFilter, drawn: DrawnSet): Card[] {
  return remainingCards(filter, drawn);
}

/** パーセント整数（表示用）。 */
export function toPercent(prob: Probability, digits = 0): string {
  return `${(prob.p * 100).toFixed(digits)}%`;
}
