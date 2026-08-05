import { useCallback, useEffect, useRef, useState } from 'react';
import { type Card } from '../domain';

interface PresenterOptions {
  autoAdvance: boolean;
  intervalMs: number;
  onDone: () => void;
}

interface Presenter {
  index: number; // 現在の表示位置（0-based）。未開始は -1。
  current: Card | null;
  started: boolean;
  isLast: boolean;
  /** カードが更新されるたびに増える。スライドイン再生の key に使う。 */
  tick: number;
  start: () => void;
  next: () => void;
  reset: () => void;
}

/**
 * カード列を1枚ずつ提示する共通ロジック。
 * autoAdvance のときは intervalMs 間隔で自動送り、最後まで行ったら onDone。
 * 手動送りのときは next() で進める。
 * sequence は ref で参照するため、start/next のコールバックは安定。
 */
export function usePresenter(sequence: readonly Card[], options: PresenterOptions): Presenter {
  const [index, setIndex] = useState(-1);
  const [tick, setTick] = useState(0);
  const timer = useRef<number | null>(null);

  const seqRef = useRef(sequence);
  seqRef.current = sequence;
  const onDoneRef = useRef(options.onDone);
  onDoneRef.current = options.onDone;

  const clear = useCallback(() => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  const advanceTo = useCallback(
    (nextIndex: number) => {
      if (nextIndex >= seqRef.current.length) {
        clear();
        setIndex(seqRef.current.length);
        onDoneRef.current();
        return;
      }
      setIndex(nextIndex);
      setTick((t) => t + 1);
    },
    [clear],
  );

  const start = useCallback(() => {
    clear();
    if (seqRef.current.length === 0) {
      onDoneRef.current();
      return;
    }
    setIndex(0);
    setTick((t) => t + 1);
  }, [clear]);

  const next = useCallback(() => {
    setIndex((i) => {
      const nextIndex = i + 1;
      if (nextIndex >= seqRef.current.length) {
        clear();
        onDoneRef.current();
        return seqRef.current.length;
      }
      setTick((t) => t + 1);
      return nextIndex;
    });
  }, [clear]);

  const reset = useCallback(() => {
    clear();
    setIndex(-1);
  }, [clear]);

  // 自動送り
  useEffect(() => {
    if (index < 0 || index >= seqRef.current.length || !options.autoAdvance) return;
    clear();
    timer.current = window.setTimeout(() => {
      advanceTo(index + 1);
    }, options.intervalMs);
    return clear;
  }, [index, options.autoAdvance, options.intervalMs, advanceTo, clear]);

  useEffect(() => clear, [clear]);

  const len = sequence.length;
  return {
    index,
    current: index >= 0 && index < len ? (sequence[index] ?? null) : null,
    started: index >= 0,
    isLast: index === len - 1,
    tick,
    start,
    next,
    reset,
  };
}
