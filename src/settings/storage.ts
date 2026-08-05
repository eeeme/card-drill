// 設定の永続化。軽量なので localStorage を使う（統計は IndexedDB）。
import { SUITS, RANK_MIN, RANK_MAX, isRank } from '../domain';
import { type Settings, DEFAULT_SETTINGS } from './types';

const KEY = 'card-drill:settings:v1';

function clampNumber(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

/** 保存データは信用しない。壊れていてもデフォルトに寄せて必ず有効な Settings を返す。 */
export function sanitize(raw: unknown): Settings {
  const d = DEFAULT_SETTINGS;
  if (typeof raw !== 'object' || raw === null) return d;
  const o = raw as Record<string, unknown>;

  const filterRaw = (o.filter ?? {}) as Record<string, unknown>;
  const suits = Array.isArray(filterRaw.suits)
    ? SUITS.filter((s) => (filterRaw.suits as unknown[]).includes(s))
    : d.filter.suits;
  const rankMinRaw = filterRaw.rankMin;
  const rankMaxRaw = filterRaw.rankMax;
  const rankMin = isRank(Number(rankMinRaw)) ? (Number(rankMinRaw) as typeof RANK_MIN) : RANK_MIN;
  const rankMax = isRank(Number(rankMaxRaw)) ? (Number(rankMaxRaw) as typeof RANK_MAX) : RANK_MAX;

  return {
    filter: {
      suits: suits.length > 0 ? suits : d.filter.suits,
      rankMin: Math.min(rankMin, rankMax) as typeof RANK_MIN,
      rankMax: Math.max(rankMin, rankMax) as typeof RANK_MAX,
    },
    count: clampNumber(o.count, d.count, 1, 54),
    presentationSpeedMs: clampNumber(o.presentationSpeedMs, d.presentationSpeedMs, 100, 6000),
    displayTimeMs: clampNumber(o.displayTimeMs, d.displayTimeMs, 100, 6000),
    timeLimitSec: clampNumber(o.timeLimitSec, d.timeLimitSec, 3, 120),
    slideIn: typeof o.slideIn === 'boolean' ? o.slideIn : d.slideIn,
    autoAdvance: typeof o.autoAdvance === 'boolean' ? o.autoAdvance : d.autoAdvance,
  };
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return sanitize(JSON.parse(raw));
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // ストレージ不可でも致命的でないので黙って諦める
  }
}
