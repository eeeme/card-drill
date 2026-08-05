import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Screen } from '../components/Screen';
import { CardView } from '../components/CardView';
import { SettingsPanel } from '../components/SettingsPanel';
import { useSettings } from '../settings/SettingsContext';
import {
  type Card,
  type QuizQuestion,
  buildSequence,
  toDrawnSet,
  countRemainingWhere,
  generateQuestion,
} from '../domain';
import { addStat } from '../storage/db';
import { usePresenter } from './usePresenter';
import { AccuracyBig, ResultActions } from './DrillShell';
import './modes.css';

type Phase = 'setup' | 'memorize' | 'asking' | 'reveal' | 'result';

const NUM_QUESTIONS = 5;

export function QuizMode() {
  const { settings } = useSettings();
  const [phase, setPhase] = useState<Phase>('setup');
  const [sequence, setSequence] = useState<Card[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [input, setInput] = useState('');
  const [results, setResults] = useState<boolean[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [lastActual, setLastActual] = useState(0);
  const [startedAt, setStartedAt] = useState(0);

  const presenter = usePresenter(sequence, {
    autoAdvance: settings.autoAdvance,
    intervalMs: settings.presentationSpeedMs,
    onDone: () => beginQuiz(),
  });

  const drawnSet = useMemo(() => toDrawnSet(sequence), [sequence]);

  const reset = presenter.reset;
  const begin = useCallback(() => {
    const seq = buildSequence(settings.filter, settings.count);
    reset();
    setSequence(seq);
    setQuestions([]);
    setQIndex(0);
    setResults([]);
    setInput('');
    setStartedAt(Date.now());
    setPhase('memorize');
  }, [settings, reset]);

  const start = presenter.start;
  useEffect(() => {
    if (phase === 'memorize' && sequence.length > 0 && presenter.index < 0) start();
  }, [phase, sequence, presenter.index, start]);

  const beginQuiz = useCallback(() => {
    const qs: QuizQuestion[] = [];
    for (let i = 0; i < NUM_QUESTIONS; i++) qs.push(generateQuestion(settings.filter));
    setQuestions(qs);
    setQIndex(0);
    setInput('');
    setTimeLeft(settings.timeLimitSec);
    setPhase('asking');
  }, [settings.filter, settings.timeLimitSec]);

  const currentQuestion = questions[qIndex] ?? null;

  const reveal = useCallback(
    (userValue: number | null) => {
      if (!currentQuestion) return;
      const actual = countRemainingWhere(settings.filter, drawnSet, currentQuestion.predicate);
      const correct = userValue !== null && userValue === actual;
      setLastActual(actual);
      setResults((prev) => [...prev, correct]);
      setPhase('reveal');
    },
    [currentQuestion, settings.filter, drawnSet],
  );

  // タイマー（asking 中のみ）
  const revealRef = useRef(reveal);
  revealRef.current = reveal;
  useEffect(() => {
    if (phase !== 'asking') return;
    if (timeLeft <= 0) {
      const v = input.trim() === '' ? null : Number(input);
      revealRef.current(Number.isFinite(v as number) ? (v as number) : null);
      return;
    }
    const id = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
  }, [phase, timeLeft, input]);

  const submit = useCallback(() => {
    const v = input.trim() === '' ? null : Number(input);
    reveal(Number.isFinite(v as number) ? (v as number) : null);
  }, [input, reveal]);

  const nextQuestion = useCallback(() => {
    const nextIndex = qIndex + 1;
    if (nextIndex >= questions.length) {
      const correctCount = results.filter(Boolean).length;
      void addStat({
        mode: 'quiz',
        ts: Date.now(),
        correct: correctCount,
        total: questions.length,
        accuracy: questions.length === 0 ? 0 : correctCount / questions.length,
        durationMs: Date.now() - startedAt,
      });
      setPhase('result');
      return;
    }
    setQIndex(nextIndex);
    setInput('');
    setTimeLeft(settings.timeLimitSec);
    setPhase('asking');
  }, [qIndex, questions.length, results, startedAt, settings.timeLimitSec]);

  if (phase === 'setup') {
    return (
      <Screen
        title="残量クイズ"
        subtitle={`カードを見せたあと、${NUM_QUESTIONS}問の即答クイズ。「♥は残り何枚？」を制限時間内に。`}
      >
        <div className="stack">
          <SettingsPanel
            show={['filter', 'count', 'presentationSpeed', 'timeLimit', 'slideIn', 'autoAdvance']}
          />
          <button type="button" className="btn btn--primary btn--block" onClick={begin}>
            開始
          </button>
        </div>
      </Screen>
    );
  }

  if (phase === 'memorize') {
    return (
      <Screen title="残量クイズ" showBack={false} subtitle="出るカードを追う。グリッドは出ない。">
        <div className="stage">
          <div className="stage-counter">
            <span className="mono">{presenter.index + 1}</span> / {sequence.length}
          </div>
          <div className="stage-card">
            {presenter.current && (
              <CardView key={presenter.tick} card={presenter.current} slideIn={settings.slideIn} />
            )}
          </div>
          {!settings.autoAdvance ? (
            <button type="button" className="btn btn--primary btn--block" onClick={presenter.next}>
              {presenter.isLast ? 'クイズへ' : '次のカード'}
            </button>
          ) : (
            <p className="center screen-sub">自動で進みます…</p>
          )}
        </div>
      </Screen>
    );
  }

  if ((phase === 'asking' || phase === 'reveal') && currentQuestion) {
    const danger = phase === 'asking' && timeLeft <= 3;
    return (
      <Screen title={`残量クイズ ${qIndex + 1}/${questions.length}`} showBack={false}>
        <div className="stack">
          <div className={`quiz-timer ${danger ? 'quiz-timer--danger' : ''}`}>
            {phase === 'asking' ? `${timeLeft}s` : '—'}
          </div>
          <div className="quiz-question">{currentQuestion.label}</div>

          {phase === 'asking' ? (
            <>
              <input
                className="answer-input"
                type="number"
                inputMode="numeric"
                autoFocus
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submit();
                }}
                placeholder="残り枚数"
                aria-label="残り枚数の回答"
              />
              <button type="button" className="btn btn--primary btn--block" onClick={submit}>
                回答
              </button>
            </>
          ) : (
            <>
              <div className="panel center">
                <p className="result-detail" style={{ marginTop: 0 }}>
                  あなたの回答：<span className="mono">{input.trim() === '' ? '—' : input}</span>
                </p>
                <div className="big-number">{lastActual}</div>
                <p className="result-detail">
                  {results[results.length - 1] ? '正解' : '不正解'}（正しくは {lastActual} 枚）
                </p>
              </div>
              <button type="button" className="btn btn--primary btn--block" onClick={nextQuestion}>
                {qIndex + 1 >= questions.length ? '結果へ' : '次の問題'}
              </button>
            </>
          )}
        </div>
      </Screen>
    );
  }

  // result
  const correctCount = results.filter(Boolean).length;
  const accuracy = questions.length === 0 ? 0 : correctCount / questions.length;
  return (
    <Screen title="残量クイズ — 結果" showBack={false}>
      <div className="stack">
        <AccuracyBig accuracy={accuracy} />
        <p className="center result-detail">
          {questions.length} 問中 {correctCount} 問正解
        </p>
        <ResultActions onRetry={begin} />
      </div>
    </Screen>
  );
}
