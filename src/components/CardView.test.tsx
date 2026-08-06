import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { CardView } from './CardView';
import { type Rank } from '../domain';

function pipCount(rank: Rank): number {
  const html = renderToStaticMarkup(<CardView card={{ suit: 'S', rank }} />);
  // ピップ要素の class は "card-face__pip " で始まる（末尾スペース）。
  // 内側フィールドのコンテナ class "card-face__pips" とは区別される。
  return html.split('card-face__pip ').length - 1;
}

describe('CardView のピップ配置', () => {
  it('A〜10 はランクぶんのマークを表示する', () => {
    for (let r = 1 as Rank; r <= 10; r = (r + 1) as Rank) {
      expect(pipCount(r)).toBe(r);
    }
  });

  it('J/Q/K は絵札（マークのピップは並べない）', () => {
    for (const r of [11, 12, 13] as Rank[]) {
      const html = renderToStaticMarkup(<CardView card={{ suit: 'H', rank: r }} />);
      expect(html).toContain('card-face__court-letter');
      expect(pipCount(r)).toBe(0);
    }
  });

  it('色はマークで決まる（♥＝赤 / ♠＝黒）', () => {
    expect(renderToStaticMarkup(<CardView card={{ suit: 'H', rank: 5 }} />)).toContain(
      'card-face--red',
    );
    expect(renderToStaticMarkup(<CardView card={{ suit: 'S', rank: 5 }} />)).toContain(
      'card-face--black',
    );
  });
});
