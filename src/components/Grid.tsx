import { memo } from 'react';
import {
  type Card,
  type CardId,
  type Suit,
  SUITS,
  RANKS,
  cardId,
  suitColor,
  suitSymbol,
  rankLabel,
} from '../domain';
import { type RangeFilter, isCardInFilter } from '../domain';
import './Grid.css';

export type CellState = 'lit' | 'grayed' | 'out';

interface GridProps {
  filter: RangeFilter;
  /** 出た（グレーアウトする）カード集合。 */
  drawn?: ReadonlySet<CardId> | undefined;
  /** 選択モード：ユーザーが答えとしてタップ選択できる。 */
  selectable?: boolean | undefined;
  selected?: ReadonlySet<CardId> | undefined;
  onToggle?: ((card: Card) => void) | undefined;
  /** 答え合わせ後のハイライト（正解=緑・誤り=赤）。 */
  correctIds?: ReadonlySet<CardId> | undefined;
  wrongIds?: ReadonlySet<CardId> | undefined;
}

function cellStateOf(card: Card, filter: RangeFilter, drawn?: ReadonlySet<CardId>): CellState {
  if (!isCardInFilter(card, filter)) return 'out';
  if (drawn?.has(cardId(card))) return 'grayed';
  return 'lit';
}

function GridBase({
  filter,
  drawn,
  selectable = false,
  selected,
  onToggle,
  correctIds,
  wrongIds,
}: GridProps) {
  return (
    <div className="grid" role="grid" aria-label="残量グリッド">
      <div className="grid__corner" aria-hidden />
      {RANKS.map((rank) => (
        <div key={`h${rank}`} className="grid__rank-head mono" aria-hidden>
          {rankLabel(rank)}
        </div>
      ))}

      {SUITS.map((suit: Suit) => (
        <GridRow
          key={suit}
          suit={suit}
          filter={filter}
          drawn={drawn}
          selectable={selectable}
          selected={selected}
          onToggle={onToggle}
          correctIds={correctIds}
          wrongIds={wrongIds}
        />
      ))}
    </div>
  );
}

function GridRow({
  suit,
  filter,
  drawn,
  selectable,
  selected,
  onToggle,
  correctIds,
  wrongIds,
}: { suit: Suit } & Omit<GridProps, 'filter'> & { filter: RangeFilter }) {
  const color = suitColor(suit);
  return (
    <>
      <div className={`grid__suit-head grid__suit-head--${color}`} aria-hidden>
        {suitSymbol(suit)}
      </div>
      {RANKS.map((rank) => {
        const card: Card = { suit, rank };
        const id = cardId(card);
        const state = cellStateOf(card, filter, drawn);
        const isSelected = selected?.has(id) ?? false;
        const isCorrect = correctIds?.has(id) ?? false;
        const isWrong = wrongIds?.has(id) ?? false;
        const interactive = selectable && state !== 'out';
        const cls = [
          'grid__cell',
          `grid__cell--${state}`,
          `grid__cell--${color}`,
          isSelected ? 'is-selected' : '',
          isCorrect ? 'is-correct' : '',
          isWrong ? 'is-wrong' : '',
        ].join(' ');
        const content = state === 'out' ? '' : suitSymbol(suit);
        if (interactive) {
          return (
            <button
              key={id}
              type="button"
              className={cls}
              aria-pressed={isSelected}
              aria-label={`${suitSymbol(suit)}${rankLabel(rank)}`}
              onClick={() => onToggle?.(card)}
            >
              <span className="grid__cell-sym">{content}</span>
            </button>
          );
        }
        return (
          <div key={id} className={cls} role="gridcell">
            <span className="grid__cell-sym">{content}</span>
          </div>
        );
      })}
    </>
  );
}

export const Grid = memo(GridBase);
