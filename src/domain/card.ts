// カードモデル。UI 非依存の純粋ロジック。全モードで共有する。

export const SUITS = ['S', 'H', 'D', 'C'] as const;
export type Suit = (typeof SUITS)[number]; // ♠ ♥ ♦ ♣

/** ランクは 1..13（1=A, 11=J, 12=Q, 13=K）。数値で扱うと範囲絞り込みが素直。 */
export const RANKS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as const;
export type Rank = (typeof RANKS)[number];
export const RANK_MIN = 1;
export const RANK_MAX = 13;

export type Color = 'red' | 'black';

export interface Card {
  readonly suit: Suit;
  readonly rank: Rank;
}

/** 一意な識別子（例: "S1", "H13"）。集合の重複判定・キーに使う。 */
export type CardId = string;

export function cardId(card: Card): CardId {
  return `${card.suit}${card.rank}`;
}

export function cardFromId(id: CardId): Card {
  const suit = id[0] as Suit;
  const rank = Number(id.slice(1)) as Rank;
  return { suit, rank };
}

export function suitColor(suit: Suit): Color {
  return suit === 'H' || suit === 'D' ? 'red' : 'black';
}

export function cardColor(card: Card): Color {
  return suitColor(card.suit);
}

const SUIT_SYMBOL: Record<Suit, string> = { S: '♠', H: '♥', D: '♦', C: '♣' };
const SUIT_NAME_JA: Record<Suit, string> = {
  S: 'スペード',
  H: 'ハート',
  D: 'ダイヤ',
  C: 'クラブ',
};

export function suitSymbol(suit: Suit): string {
  return SUIT_SYMBOL[suit];
}

export function suitNameJa(suit: Suit): string {
  return SUIT_NAME_JA[suit];
}

const RANK_LABEL: Record<Rank, string> = {
  1: 'A',
  2: '2',
  3: '3',
  4: '4',
  5: '5',
  6: '6',
  7: '7',
  8: '8',
  9: '9',
  10: '10',
  11: 'J',
  12: 'Q',
  13: 'K',
};

export function rankLabel(rank: Rank): string {
  return RANK_LABEL[rank];
}

/** 表示用のカードラベル（例: "♥A", "♠10"）。 */
export function cardLabel(card: Card): string {
  return `${suitSymbol(card.suit)}${rankLabel(card.rank)}`;
}

export function isRank(n: number): n is Rank {
  return Number.isInteger(n) && n >= RANK_MIN && n <= RANK_MAX;
}

export function isSuit(s: string): s is Suit {
  return (SUITS as readonly string[]).includes(s);
}
