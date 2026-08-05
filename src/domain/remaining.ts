// 残量計算。出たカード集合 → 未出集合。
import { type Card, type CardId, cardId } from './card';
import { type RangeFilter } from './filter';
import { filteredDeck } from './deck';

/** 出た（グレーアウトする）カードの集合を CardId で持つ。 */
export type DrawnSet = ReadonlySet<CardId>;

export function toDrawnSet(cards: readonly Card[]): Set<CardId> {
  return new Set(cards.map(cardId));
}

export function isDrawn(card: Card, drawn: DrawnSet): boolean {
  return drawn.has(cardId(card));
}

/** 絞り込み範囲の全量のうち、まだ出ていないカード（点灯）。 */
export function remainingCards(filter: RangeFilter, drawn: DrawnSet): Card[] {
  return filteredDeck(filter).filter((c) => !drawn.has(cardId(c)));
}

/** 絞り込み範囲の全量のうち、既に出たカード（グレーアウト）。 */
export function drawnCards(filter: RangeFilter, drawn: DrawnSet): Card[] {
  return filteredDeck(filter).filter((c) => drawn.has(cardId(c)));
}

export function remainingCount(filter: RangeFilter, drawn: DrawnSet): number {
  return remainingCards(filter, drawn).length;
}

/** 述語に一致する残カード枚数（残量クイズ・確率の共通部品）。 */
export function countRemainingWhere(
  filter: RangeFilter,
  drawn: DrawnSet,
  predicate: (card: Card) => boolean,
): number {
  return remainingCards(filter, drawn).filter(predicate).length;
}

/**
 * 答え合わせ：ユーザーが選んだ集合 vs 正解集合。
 * 記憶モード＝出たカード、残量把握モード＝残っているカード の照合に共用。
 */
export interface Judgement {
  readonly correct: Card[]; // 正解かつ選んだ
  readonly missed: Card[]; // 正解だが選ばなかった
  readonly wrong: Card[]; // 選んだが不正解
  readonly total: number; // 正解集合の枚数
  readonly accuracy: number; // 0..1
}

export function judgeSelection(answer: readonly Card[], selected: readonly Card[]): Judgement {
  const answerSet = toDrawnSet(answer);
  const selectedSet = toDrawnSet(selected);
  const correct: Card[] = [];
  const missed: Card[] = [];
  for (const card of answer) {
    if (selectedSet.has(cardId(card))) correct.push(card);
    else missed.push(card);
  }
  const wrong: Card[] = [];
  for (const card of selected) {
    if (!answerSet.has(cardId(card))) wrong.push(card);
  }
  const total = answer.length;
  const accuracy = total === 0 ? 1 : correct.length / total;
  return { correct, missed, wrong, total, accuracy };
}
