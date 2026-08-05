import {
  SUITS,
  RANKS,
  type Rank,
  type Suit,
  suitSymbol,
  suitColor,
  rankLabel,
  RED_SUITS,
  BLACK_SUITS,
  filterCardCount,
} from '../domain';
import { useSettings } from '../settings/SettingsContext';
import { LIMITS } from '../settings/types';
import { Field, Toggle, Slider, ChipToggle } from './controls';

export type SettingsSection =
  | 'filter'
  | 'count'
  | 'presentationSpeed'
  | 'displayTime'
  | 'timeLimit'
  | 'slideIn'
  | 'autoAdvance';

interface SettingsPanelProps {
  /** 表示する設定セクション。モードごとに関係するものだけ出す。 */
  show: readonly SettingsSection[];
}

export function SettingsPanel({ show }: SettingsPanelProps) {
  const { settings, update } = useSettings();
  const { filter } = settings;
  const has = (s: SettingsSection) => show.includes(s);

  const toggleSuit = (suit: Suit) => {
    const next = filter.suits.includes(suit)
      ? filter.suits.filter((s) => s !== suit)
      : [...filter.suits, suit];
    if (next.length === 0) return; // 最低1マークは残す
    update({ filter: { ...filter, suits: SUITS.filter((s) => next.includes(s)) } });
  };

  const setSuits = (suits: readonly Suit[]) => update({ filter: { ...filter, suits } });

  const setRank = (which: 'rankMin' | 'rankMax', value: Rank) => {
    const nextMin = which === 'rankMin' ? value : filter.rankMin;
    const nextMax = which === 'rankMax' ? value : filter.rankMax;
    update({
      filter: {
        ...filter,
        rankMin: Math.min(nextMin, nextMax) as Rank,
        rankMax: Math.max(nextMin, nextMax) as Rank,
      },
    });
  };

  const total = filterCardCount(filter);

  return (
    <div className="stack">
      {has('filter') && (
        <div className="panel stack">
          <Field label="マーク" hint={`対象 ${total} 枚`}>
            <div className="row row--wrap">
              {SUITS.map((s) => (
                <ChipToggle
                  key={s}
                  active={filter.suits.includes(s)}
                  color={suitColor(s)}
                  onClick={() => toggleSuit(s)}
                >
                  {suitSymbol(s)}
                </ChipToggle>
              ))}
            </div>
            <div className="row row--wrap" style={{ marginTop: 8 }}>
              <button type="button" className="pill" onClick={() => setSuits(SUITS)}>
                全マーク
              </button>
              <button type="button" className="pill" onClick={() => setSuits(RED_SUITS)}>
                赤のみ
              </button>
              <button type="button" className="pill" onClick={() => setSuits(BLACK_SUITS)}>
                黒のみ
              </button>
            </div>
          </Field>

          <hr className="divider" />

          <Field label="ランク範囲">
            <div className="row">
              <RankSelect value={filter.rankMin} onChange={(r) => setRank('rankMin', r)} />
              <span className="field__hint">〜</span>
              <RankSelect value={filter.rankMax} onChange={(r) => setRank('rankMax', r)} />
            </div>
          </Field>
        </div>
      )}

      {(has('count') ||
        has('presentationSpeed') ||
        has('displayTime') ||
        has('timeLimit') ||
        has('slideIn') ||
        has('autoAdvance')) && (
        <div className="panel stack">
          {has('count') && (
            <Field label="出題枚数" hint={`最大 ${total}`}>
              <Slider
                value={Math.min(settings.count, total)}
                min={LIMITS.count.min}
                max={Math.max(LIMITS.count.min, total)}
                step={LIMITS.count.step}
                onChange={(v) => update({ count: v })}
                format={(v) => `${v} 枚`}
              />
            </Field>
          )}

          {has('presentationSpeed') && (
            <Field label="提示速度" hint="自動送りの間隔">
              <Slider
                value={settings.presentationSpeedMs}
                min={LIMITS.presentationSpeedMs.min}
                max={LIMITS.presentationSpeedMs.max}
                step={LIMITS.presentationSpeedMs.step}
                onChange={(v) => update({ presentationSpeedMs: v })}
                format={(v) => `${(v / 1000).toFixed(1)}秒`}
              />
            </Field>
          )}

          {has('displayTime') && (
            <Field label="表示時間" hint="1枚を見せる長さ">
              <Slider
                value={settings.displayTimeMs}
                min={LIMITS.displayTimeMs.min}
                max={LIMITS.displayTimeMs.max}
                step={LIMITS.displayTimeMs.step}
                onChange={(v) => update({ displayTimeMs: v })}
                format={(v) => `${(v / 1000).toFixed(1)}秒`}
              />
            </Field>
          )}

          {has('timeLimit') && (
            <Field label="制限時間">
              <Slider
                value={settings.timeLimitSec}
                min={LIMITS.timeLimitSec.min}
                max={LIMITS.timeLimitSec.max}
                step={LIMITS.timeLimitSec.step}
                onChange={(v) => update({ timeLimitSec: v })}
                format={(v) => `${v}秒`}
              />
            </Field>
          )}

          {has('slideIn') && (
            <Toggle
              checked={settings.slideIn}
              onChange={(v) => update({ slideIn: v })}
              label="スライドイン演出"
            />
          )}

          {has('autoAdvance') && (
            <Toggle
              checked={settings.autoAdvance}
              onChange={(v) => update({ autoAdvance: v })}
              label="自動で次のカードへ"
            />
          )}
        </div>
      )}
    </div>
  );
}

function RankSelect({ value, onChange }: { value: Rank; onChange: (r: Rank) => void }) {
  return (
    <select
      className="rank-select"
      value={value}
      onChange={(e) => onChange(Number(e.target.value) as Rank)}
      aria-label="ランク"
    >
      {RANKS.map((r) => (
        <option key={r} value={r}>
          {rankLabel(r)}
        </option>
      ))}
    </select>
  );
}
