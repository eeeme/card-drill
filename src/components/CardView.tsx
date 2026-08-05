import { memo } from 'react';
import { type Card, cardColor, rankLabel, suitSymbol } from '../domain';
import './CardView.css';

interface CardViewProps {
  card: Card;
  /** スライドイン演出を使うか（設定連動）。key を変えて再マウントすると再生される。 */
  slideIn?: boolean;
  size?: 'lg' | 'md' | 'sm';
}

/** 白地に赤(♥♦)/黒(♠♣)のトランプ1枚。場に出る演出は画面外からのスライドイン。 */
function CardViewBase({ card, slideIn = false, size = 'lg' }: CardViewProps) {
  const color = cardColor(card);
  const sym = suitSymbol(card.suit);
  const label = rankLabel(card.rank);
  return (
    <div
      className={[
        'card-face',
        `card-face--${size}`,
        `card-face--${color}`,
        slideIn ? 'card-face--slide' : '',
      ].join(' ')}
      role="img"
      aria-label={`${card.suit === 'H' ? 'ハート' : card.suit === 'D' ? 'ダイヤ' : card.suit === 'S' ? 'スペード' : 'クラブ'}の${label}`}
    >
      <span className="card-face__corner card-face__corner--tl">
        <span className="card-face__rank mono">{label}</span>
        <span className="card-face__suit">{sym}</span>
      </span>
      <span className="card-face__pip">{sym}</span>
      <span className="card-face__corner card-face__corner--br">
        <span className="card-face__rank mono">{label}</span>
        <span className="card-face__suit">{sym}</span>
      </span>
    </div>
  );
}

export const CardView = memo(CardViewBase);
