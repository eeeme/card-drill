import { useCallback, useMemo, useState } from 'react';
import { Screen } from '../components/Screen';
import { Grid } from '../components/Grid';
import { CardView } from '../components/CardView';
import { SettingsPanel } from '../components/SettingsPanel';
import { GridLegend } from './DrillShell';
import { useSettings } from '../settings/SettingsContext';
import { useNav } from '../app/navigation';
import {
  type Card,
  type Rank,
  RANKS,
  rankLabel,
  buildSequence,
  toDrawnSet,
  probColor,
  probSuit,
  probRankAtLeast,
  probRankAtMost,
  toPercent,
  type Probability,
} from '../domain';
import './modes.css';

export function ProbabilityMode() {
  const { settings } = useSettings();
  const { navigate } = useNav();
  const [started, setStarted] = useState(false);
  const [order, setOrder] = useState<Card[]>([]);
  const [drawnCount, setDrawnCount] = useState(0);
  const [threshold, setThreshold] = useState<Rank>(10);

  const begin = useCallback(() => {
    setOrder(buildSequence(settings.filter, undefined));
    setDrawnCount(0);
    setStarted(true);
  }, [settings.filter]);

  const drawnCards = useMemo(() => order.slice(0, drawnCount), [order, drawnCount]);
  const remaining = useMemo(() => order.slice(drawnCount), [order, drawnCount]);
  const drawnSet = useMemo(() => toDrawnSet(drawnCards), [drawnCards]);
  const lastCard = drawnCount > 0 ? order[drawnCount - 1] : null;

  const draw = useCallback(() => {
    setDrawnCount((n) => Math.min(n + 1, order.length));
  }, [order.length]);

  if (!started) {
    return (
      <Screen
        title="確率"
        subtitle="残カードから、次の1枚が条件を満たす確率を動的に計算する。1枚引くたびに更新される。"
      >
        <div className="stack">
          <SettingsPanel show={['filter']} />
          <button type="button" className="btn btn--primary btn--block" onClick={begin}>
            開始
          </button>
        </div>
      </Screen>
    );
  }

  const rows: { label: string; p: Probability }[] = [
    { label: '赤', p: probColor(remaining, 'red') },
    { label: '黒', p: probColor(remaining, 'black') },
    { label: '♠', p: probSuit(remaining, 'S') },
    { label: '♥', p: probSuit(remaining, 'H') },
    { label: '♦', p: probSuit(remaining, 'D') },
    { label: '♣', p: probSuit(remaining, 'C') },
    { label: `${rankLabel(threshold)} 以上`, p: probRankAtLeast(remaining, threshold) },
    { label: `${rankLabel(threshold)} 以下`, p: probRankAtMost(remaining, threshold) },
  ];

  const done = drawnCount >= order.length;

  return (
    <Screen title="確率" showBack={false}>
      <div className="stack">
        <div className="panel center">
          <div className="stage-counter">残り</div>
          <div className="big-number">{remaining.length}</div>
          <div className="stage-counter" style={{ marginTop: 6 }}>
            全 {order.length} 枚中 {drawnCount} 枚出た
          </div>
        </div>

        <Grid filter={settings.filter} drawn={drawnSet} />
        <GridLegend />

        <div className="stage-card" style={{ minHeight: '20vh' }}>
          {lastCard ? (
            <CardView key={drawnCount} card={lastCard} slideIn={settings.slideIn} size="md" />
          ) : (
            <p className="screen-sub">まだ引いていません</p>
          )}
        </div>

        <div className="panel stack">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="field__label">ランク基準</span>
            <select
              className="rank-select"
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value) as Rank)}
              aria-label="ランク基準"
            >
              {RANKS.map((r) => (
                <option key={r} value={r}>
                  {rankLabel(r)}
                </option>
              ))}
            </select>
          </div>
          <hr className="divider" />
          <div className="prob-list">
            {rows.map((row) => (
              <div key={row.label} className="prob-row">
                <span className="prob-row__label">{row.label}</span>
                <span className="prob-row__bar">
                  <span className="prob-row__fill" style={{ width: `${row.p.p * 100}%` }} />
                </span>
                <span className="prob-row__val">
                  {toPercent(row.p, 1)}
                  <span className="screen-sub" style={{ marginLeft: 4 }}>
                    {row.p.favorable}/{row.p.total}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="stage-actions">
          <button
            type="button"
            className="btn btn--ghost btn--block"
            onClick={() => navigate({ name: 'home' })}
          >
            ホーム
          </button>
          <button
            type="button"
            className="btn btn--primary btn--block"
            onClick={draw}
            disabled={done}
          >
            {done ? '引き切った' : '1枚引く'}
          </button>
        </div>
        {done && (
          <button type="button" className="btn btn--ghost btn--block" onClick={begin}>
            シャッフルして最初から
          </button>
        )}
      </div>
    </Screen>
  );
}
