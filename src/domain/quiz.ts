// 残量クイズの設問生成（純粋ロジック）。
import {
  type Card,
  type Suit,
  type Rank,
  suitNameJa,
  rankLabel,
  suitColor,
  cardColor,
} from './card';
import { type RangeFilter } from './filter';

export type QuizKind = 'suit' | 'color' | 'rankAtLeast' | 'rankAtMost';

export interface QuizQuestion {
  kind: QuizKind;
  /** 表示用の問い（例:「♥ は残り何枚？」）。 */
  label: string;
  /** 残枚数を数えるための述語。 */
  predicate: (card: Card) => boolean;
}

const SUIT_SYMBOL: Record<Suit, string> = { S: '♠', H: '♥', D: '♦', C: '♣' };

export function suitQuestion(suit: Suit): QuizQuestion {
  return {
    kind: 'suit',
    label: `${SUIT_SYMBOL[suit]}（${suitNameJa(suit)}）は残り何枚？`,
    predicate: (c) => c.suit === suit,
  };
}

export function colorQuestion(color: 'red' | 'black'): QuizQuestion {
  return {
    kind: 'color',
    label: `${color === 'red' ? '赤' : '黒'}は残り何枚？`,
    predicate: (c) => cardColor(c) === color,
  };
}

export function rankAtLeastQuestion(rank: Rank): QuizQuestion {
  return {
    kind: 'rankAtLeast',
    label: `${rankLabel(rank)} 以上は残り何枚？`,
    predicate: (c) => c.rank >= rank,
  };
}

export function rankAtMostQuestion(rank: Rank): QuizQuestion {
  return {
    kind: 'rankAtMost',
    label: `${rankLabel(rank)} 以下は残り何枚？`,
    predicate: (c) => c.rank <= rank,
  };
}

/**
 * フィルタ範囲に応じたランダム設問を作る。
 * マークが1つに絞られている場合は「マーク／色」設問を避け、ランク設問に寄せる。
 */
export function generateQuestion(
  filter: RangeFilter,
  rng: () => number = Math.random,
): QuizQuestion {
  const candidates: QuizQuestion[] = [];

  if (filter.suits.length >= 2) {
    for (const s of filter.suits) candidates.push(suitQuestion(s));
    const hasRed = filter.suits.some((s) => suitColor(s) === 'red');
    const hasBlack = filter.suits.some((s) => suitColor(s) === 'black');
    if (hasRed && hasBlack) {
      candidates.push(colorQuestion('red'));
      candidates.push(colorQuestion('black'));
    }
  }

  // ランク設問（範囲内の内側の境界を選ぶと自明になりにくい）
  if (filter.rankMax > filter.rankMin) {
    const lo = filter.rankMin;
    const hi = filter.rankMax;
    const midHigh = Math.min(
      hi,
      Math.max((lo + 1) as Rank, Math.round((lo + hi) / 2) as Rank),
    ) as Rank;
    const midLow = Math.max(
      lo,
      Math.min((hi - 1) as Rank, Math.round((lo + hi) / 2) as Rank),
    ) as Rank;
    candidates.push(rankAtLeastQuestion(midHigh));
    candidates.push(rankAtMostQuestion(midLow));
  }

  if (candidates.length === 0) {
    // 1マーク・1ランクの極端な絞り込み。マーク設問にフォールバック。
    const suit = filter.suits[0] ?? 'S';
    return suitQuestion(suit);
  }
  const idx = Math.floor(rng() * candidates.length) % candidates.length;
  return candidates[idx]!;
}
