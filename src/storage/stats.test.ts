import { describe, it, expect } from 'vitest';
import { type StatRecord } from './db';
import { summarize, totalRuns } from './stats';

const rec = (mode: StatRecord['mode'], accuracy: number, ts: number): StatRecord => ({
  mode,
  accuracy,
  ts,
  correct: Math.round(accuracy * 10),
  total: 10,
  durationMs: 1000,
});

describe('stats summarize', () => {
  const records: StatRecord[] = [
    rec('memory', 0.5, 100),
    rec('memory', 1.0, 200),
    rec('quiz', 0.8, 150),
  ];

  it('モード別に平均・最高・回数・最終時刻を出す', () => {
    const m = summarize(records, 'memory');
    expect(m.runs).toBe(2);
    expect(m.avgAccuracy).toBeCloseTo(0.75);
    expect(m.bestAccuracy).toBe(1.0);
    expect(m.lastTs).toBe(200);
  });

  it('記録なしは runs=0', () => {
    const m = summarize(records, 'probability');
    expect(m.runs).toBe(0);
    expect(m.lastTs).toBeNull();
  });

  it('totalRuns は全件数', () => {
    expect(totalRuns(records)).toBe(3);
  });
});
