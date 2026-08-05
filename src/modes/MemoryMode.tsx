import { useCallback, useEffect, useMemo, useState } from 'react';
import { Screen } from '../components/Screen';
import { Grid } from '../components/Grid';
import { CardView } from '../components/CardView';
import { SettingsPanel } from '../components/SettingsPanel';
import { useSettings } from '../settings/SettingsContext';
import {
  type Card,
  type CardId,
  cardId,
  cardFromId,
  buildSequence,
  toDrawnSet,
  judgeSelection,
} from '../domain';
import { addStat } from '../storage/db';
import { usePresenter } from './usePresenter';
import { AccuracyBig, ResultActions, ResultLegend } from './DrillShell';
import './modes.css';

type Phase = 'setup' | 'play' | 'answer' | 'result';

export function MemoryMode() {
  const { settings } = useSettings();
  const [phase, setPhase] = useState<Phase>('setup');
  const [sequence, setSequence] = useState<Card[]>([]);
  const [selected, setSelected] = useState<Set<CardId>>(new Set());
  const [startedAt, setStartedAt] = useState(0);

  const presenter = usePresenter(sequence, {
    autoAdvance: settings.autoAdvance,
    intervalMs: settings.presentationSpeedMs,
    onDone: () => setPhase('answer'),
  });

  const reset = presenter.reset;
  const begin = useCallback(() => {
    const seq = buildSequence(settings.filter, settings.count);
    reset();
    setSequence(seq);
    setSelected(new Set());
    setStartedAt(Date.now());
    setPhase('play');
  }, [settings, reset]);

  // play に入り、sequence が用意できたら提示を開始する。
  const start = presenter.start;
  useEffect(() => {
    if (phase === 'play' && sequence.length > 0 && presenter.index < 0) {
      start();
    }
  }, [phase, sequence, presenter.index, start]);

  const toggle = useCallback((card: Card) => {
    setSelected((prev) => {
      const next = new Set(prev);
      const id = cardId(card);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const selectedCards = useMemo(() => [...selected].map(cardFromId), [selected]);
  const judgement = useMemo(
    () => judgeSelection(sequence, selectedCards),
    [sequence, selectedCards],
  );

  const submit = useCallback(() => {
    void addStat({
      mode: 'memory',
      ts: Date.now(),
      correct: judgement.correct.length,
      total: judgement.total,
      accuracy: judgement.accuracy,
      durationMs: Date.now() - startedAt,
    });
    setPhase('result');
  }, [judgement, startedAt]);

  const drawnSet = useMemo(() => toDrawnSet(sequence), [sequence]);
  const correctIds = useMemo(() => toDrawnSet(judgement.correct), [judgement]);
  const wrongIds = useMemo(() => toDrawnSet(judgement.wrong), [judgement]);
  const missedIds = useMemo(() => toDrawnSet(judgement.missed), [judgement]);

  if (phase === 'setup') {
    return (
      <Screen
        title="記憶"
        subtitle="出るカードをマーク込みで1枚ずつ覚える。最後に、出たカードをグリッドで再現する。"
      >
        <div className="stack">
          <SettingsPanel
            show={['filter', 'count', 'presentationSpeed', 'slideIn', 'autoAdvance']}
          />
          <button type="button" className="btn btn--primary btn--block" onClick={begin}>
            開始
          </button>
        </div>
      </Screen>
    );
  }

  if (phase === 'play') {
    return (
      <Screen title="記憶" showBack={false}>
        <div className="stage">
          <div className="stage-counter">
            <span className="mono">{Math.max(1, presenter.index + 1)}</span> / {sequence.length}
          </div>
          <div className="stage-card">
            {presenter.current && (
              <CardView key={presenter.tick} card={presenter.current} slideIn={settings.slideIn} />
            )}
          </div>
          {!settings.autoAdvance ? (
            <button type="button" className="btn btn--primary btn--block" onClick={presenter.next}>
              {presenter.isLast ? '答え合わせへ' : '次のカード'}
            </button>
          ) : (
            <p className="center screen-sub">自動で進みます…</p>
          )}
        </div>
      </Screen>
    );
  }

  if (phase === 'answer') {
    return (
      <Screen
        title="記憶 — 再現"
        showBack={false}
        subtitle="出たと思うカードをすべてタップして選ぶ。"
      >
        <div className="stack">
          <Grid filter={settings.filter} selectable selected={selected} onToggle={toggle} />
          <p className="center screen-sub">
            選択 <span className="mono">{selected.size}</span> / {sequence.length} 枚
          </p>
          <button type="button" className="btn btn--primary btn--block" onClick={submit}>
            答え合わせ
          </button>
        </div>
      </Screen>
    );
  }

  // result
  return (
    <Screen title="記憶 — 結果" showBack={false}>
      <div className="stack">
        <AccuracyBig accuracy={judgement.accuracy} />
        <p className="center result-detail">
          正解 {judgement.correct.length} / {judgement.total}　誤答 {judgement.wrong.length}　見逃し{' '}
          {judgement.missed.length}
        </p>
        <Grid
          filter={settings.filter}
          drawn={drawnSet}
          correctIds={correctIds}
          wrongIds={new Set([...wrongIds, ...missedIds])}
        />
        <ResultLegend />
        <ResultActions onRetry={begin} />
      </div>
    </Screen>
  );
}
