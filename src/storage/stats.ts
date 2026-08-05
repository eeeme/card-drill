// 統計の集計ロジック（UI 非依存・テスト可能）。
import { type ModeId, type StatRecord } from './db';

export interface ModeSummary {
  mode: ModeId;
  runs: number;
  avgAccuracy: number; // 0..1
  bestAccuracy: number; // 0..1
  lastTs: number | null;
}

export function summarize(records: readonly StatRecord[], mode: ModeId): ModeSummary {
  const rows = records.filter((r) => r.mode === mode);
  if (rows.length === 0) {
    return { mode, runs: 0, avgAccuracy: 0, bestAccuracy: 0, lastTs: null };
  }
  const sum = rows.reduce((a, r) => a + r.accuracy, 0);
  const best = rows.reduce((a, r) => Math.max(a, r.accuracy), 0);
  const lastTs = rows.reduce((a, r) => Math.max(a, r.ts), 0);
  return {
    mode,
    runs: rows.length,
    avgAccuracy: sum / rows.length,
    bestAccuracy: best,
    lastTs,
  };
}

export function totalRuns(records: readonly StatRecord[]): number {
  return records.length;
}
