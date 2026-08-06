import { memo } from 'react';
import { type Card, type Rank, cardColor, rankLabel, suitSymbol, suitNameJa } from '../domain';
import './CardView.css';

interface CardViewProps {
  card: Card;
  /** スライドイン演出を使うか（設定連動）。key を変えて再マウントすると再生される。 */
  slideIn?: boolean;
  size?: 'lg' | 'md' | 'sm';
}

// ピップ（マーク）の配置。x/y はカード内側フィールドに対する割合(%)。
// 実際のトランプの配置に合わせ、下半分(y>50)は180°反転させる。
const L = 26;
const C = 50;
const R = 74;

function pipPositions(rank: Rank): { x: number; y: number }[] {
  switch (rank) {
    case 1:
      return [{ x: C, y: 50 }];
    case 2:
      return [
        { x: C, y: 16 },
        { x: C, y: 84 },
      ];
    case 3:
      return [
        { x: C, y: 16 },
        { x: C, y: 50 },
        { x: C, y: 84 },
      ];
    case 4:
      return [
        { x: L, y: 16 },
        { x: R, y: 16 },
        { x: L, y: 84 },
        { x: R, y: 84 },
      ];
    case 5:
      return [
        { x: L, y: 16 },
        { x: R, y: 16 },
        { x: C, y: 50 },
        { x: L, y: 84 },
        { x: R, y: 84 },
      ];
    case 6:
      return [
        { x: L, y: 16 },
        { x: R, y: 16 },
        { x: L, y: 50 },
        { x: R, y: 50 },
        { x: L, y: 84 },
        { x: R, y: 84 },
      ];
    case 7:
      return [
        { x: L, y: 16 },
        { x: R, y: 16 },
        { x: C, y: 33 },
        { x: L, y: 50 },
        { x: R, y: 50 },
        { x: L, y: 84 },
        { x: R, y: 84 },
      ];
    case 8:
      return [
        { x: L, y: 16 },
        { x: R, y: 16 },
        { x: C, y: 33 },
        { x: L, y: 50 },
        { x: R, y: 50 },
        { x: C, y: 67 },
        { x: L, y: 84 },
        { x: R, y: 84 },
      ];
    case 9:
      return [
        { x: L, y: 15 },
        { x: R, y: 15 },
        { x: L, y: 38 },
        { x: R, y: 38 },
        { x: C, y: 50 },
        { x: L, y: 62 },
        { x: R, y: 62 },
        { x: L, y: 85 },
        { x: R, y: 85 },
      ];
    case 10:
      return [
        { x: L, y: 15 },
        { x: R, y: 15 },
        { x: C, y: 30 },
        { x: L, y: 38 },
        { x: R, y: 38 },
        { x: L, y: 62 },
        { x: R, y: 62 },
        { x: C, y: 70 },
        { x: L, y: 85 },
        { x: R, y: 85 },
      ];
    default:
      return []; // J/Q/K は絵札扱い
  }
}

/** 白地に赤(♥♦)/黒(♠♣)のトランプ1枚。ランクぶんのピップを本物同様に配置する。 */
function CardViewBase({ card, slideIn = false, size = 'lg' }: CardViewProps) {
  const color = cardColor(card);
  const sym = suitSymbol(card.suit);
  const label = rankLabel(card.rank);
  const isCourt = card.rank >= 11;
  const pips = pipPositions(card.rank);
  return (
    <div
      className={[
        'card-face',
        `card-face--${size}`,
        `card-face--${color}`,
        slideIn ? 'card-face--slide' : '',
      ].join(' ')}
      role="img"
      aria-label={`${suitNameJa(card.suit)}の${label}`}
    >
      <span className="card-face__corner card-face__corner--tl">
        <span className="card-face__rank mono">{label}</span>
        <span className="card-face__suit">{sym}</span>
      </span>

      {isCourt ? (
        <span className="card-face__court">
          <span className="card-face__court-letter mono">{label}</span>
          <span className="card-face__court-suit">{sym}</span>
        </span>
      ) : (
        <span className="card-face__pips">
          {pips.map((p, i) => (
            <span
              key={i}
              className={[
                'card-face__pip',
                p.y > 50 ? 'is-flip' : '',
                card.rank === 1 ? 'is-ace' : '',
              ].join(' ')}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            >
              {sym}
            </span>
          ))}
        </span>
      )}

      <span className="card-face__corner card-face__corner--br">
        <span className="card-face__rank mono">{label}</span>
        <span className="card-face__suit">{sym}</span>
      </span>
    </div>
  );
}

export const CardView = memo(CardViewBase);
