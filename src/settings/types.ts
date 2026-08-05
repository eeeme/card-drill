import { type RangeFilter, DEFAULT_FILTER } from '../domain';

/**
 * 共通設定。モードごとに再実装せず、この1モデルを共有する。
 * - filter: 出題範囲（マーク／ランク範囲）。「マーク数」はここの suits で表現。
 * - count: 出題枚数
 * - presentationSpeedMs: 提示速度（自動送りの間隔）
 * - displayTimeMs: 表示時間（1枚を見せる長さ）
 * - timeLimitSec: 制限時間（クイズ系）
 * - slideIn: スライドイン演出オン/オフ
 */
export interface Settings {
  filter: RangeFilter;
  count: number;
  presentationSpeedMs: number;
  displayTimeMs: number;
  timeLimitSec: number;
  slideIn: boolean;
  autoAdvance: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  filter: DEFAULT_FILTER,
  count: 20,
  presentationSpeedMs: 1000,
  displayTimeMs: 700,
  timeLimitSec: 15,
  slideIn: true,
  autoAdvance: true,
};

/** 各パラメータの範囲（UI のスライダー等で使用）。 */
export const LIMITS = {
  count: { min: 4, max: 54, step: 1 },
  presentationSpeedMs: { min: 300, max: 3000, step: 100 },
  displayTimeMs: { min: 200, max: 3000, step: 100 },
  timeLimitSec: { min: 5, max: 60, step: 5 },
} as const;

export type { RangeFilter };
