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
  remainingCards,
  judgeSelection,
} from '../domain';
import { addStat } from '../storage/db';
import { usePresenter } from './usePresenter';
import { AccuracyBig, GridLegend, ResultActions, ResultLegend } from './DrillShell';
import './modes.css';

type Phase = 'setup' | 'play' | 'answer' | 'result';

export function RemainingMode() {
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

  const start = presenter.start;
  useEffect(() => {
    if (phase === 'play' && sequence.length > 0 && presenter.index < 0) start();
  }, [phase, sequence, presenter.index, start]);

  // 提示済み（＝場に出た）カード。ライブでグレーアウトさせる signature 表示。
  const liveDrawn = useMemo(() => {
    const shown = presenter.index >= 0 ? sequence.slice(0, presenter.index + 1) : [];
    return toDrawnSet(shown);
  }, [sequence, presenter.index]);

  const fullDrawn = useMemo(() => toDrawnSet(sequence), [sequence]);
  const answerRemaining = useMemo(
    () => remainingCards(settings.filter, fullDrawn),
    [settings.filter, fullDrawn],
  );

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
    () => judgeSelection(answerRemaining, selectedCards),
    [answerRemaining, selectedCards],
  );

  const submit = useCallback(() => {
    void addStat({
      mode: 'remaining',
      ts: Date.now(),
      correct: judgement.correct.length,
      total: judgement.total,
      accuracy: judgement.accuracy,
      durationMs: Date.now() - startedAt,
    });
    setPhase('result');
  }, [judgement, startedAt]);

  const correctIds = useMemo(() => toDrawnSet(judgement.correct), [judgement]);
  const wrongIds = useMemo(
    () => toDrawnSet([...judgement.wrong, ...judgement.missed]),
    [judgement],
  );

  if (phase === 'setup') {
    return (
      <Screen
        title="残量把握"
        subtitle="出たカードを追い、残りの全量を把握する。提示中はグリッドがグレーアウトしていく。最後に、残っているカードを再現する。"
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
      <Screen title="残量把握" showBack={false}>
        <div className="stage">
          <div className="stage-counter">
            出た <span className="mono">{presenter.index + 1}</span> / {sequence.length}
          </div>
          <Grid filter={settings.filter} drawn={liveDrawn} />
          <GridLegend />
          <div className="stage-card" style={{ minHeight: '26vh' }}>
            {presenter.current && (
              <CardView
                key={presenter.tick}
                card={presenter.current}
                slideIn={settings.slideIn}
                size="md"
              />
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
        title="残量把握 — 再現"
        showBack={false}
        subtitle="残っている（＝出ていない）と思うカードをすべてタップする。"
      >
        <div className="stack">
          <Grid filter={settings.filter} selectable selected={selected} onToggle={toggle} />
          <p className="center screen-sub">
            選択 <span className="mono">{selected.size}</span> 枚　（残り {answerRemaining.length}{' '}
            枚）
          </p>
          <button type="button" className="btn btn--primary btn--block" onClick={submit}>
            答え合わせ
          </button>
        </div>
      </Screen>
    );
  }

  return (
    <Screen title="残量把握 — 結果" showBack={false}>
      <div className="stack">
        <AccuracyBig accuracy={judgement.accuracy} />
        <p className="center result-detail">
          残り {judgement.total} 枚中 正解 {judgement.correct.length}　誤答 {judgement.wrong.length}
          　見逃し {judgement.missed.length}
        </p>
        <Grid
          filter={settings.filter}
          drawn={fullDrawn}
          correctIds={correctIds}
          wrongIds={wrongIds}
        />
        <ResultLegend />
        <ResultActions onRetry={begin} />
      </div>
    </Screen>
  );
}
