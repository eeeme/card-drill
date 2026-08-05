import { useEffect, useState } from 'react';
import { Screen } from '../components/Screen';
import { READY_MODES } from '../modes/registry';
import { type ModeId, type StatRecord, allStats, clearStats } from '../storage/db';
import { summarize, totalRuns } from '../storage/stats';

function fmtDate(ts: number | null): string {
  if (!ts) return '—';
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(
    d.getMinutes(),
  ).padStart(2, '0')}`;
}

export function Stats() {
  const [records, setRecords] = useState<StatRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    void allStats().then((r) => {
      setRecords(r);
      setLoading(false);
    });
  };

  useEffect(load, []);

  const onClear = () => {
    if (!window.confirm('統計をすべて消去します。よろしいですか？')) return;
    void clearStats().then(load);
  };

  return (
    <Screen
      title="統計"
      subtitle="モード別の記録と正答率。データはこの端末内（IndexedDB）にのみ保存される。"
    >
      {loading ? (
        <p className="screen-sub center">読み込み中…</p>
      ) : (
        <div className="stack">
          <div className="pill center" style={{ alignSelf: 'center' }}>
            通算 {totalRuns(records)} 回
          </div>

          {READY_MODES.map((m) => {
            const s = summarize(records, m.id as ModeId);
            return (
              <div key={m.id} className="panel">
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <strong>{m.title}</strong>
                  <span className="screen-sub" style={{ margin: 0 }}>
                    {s.runs} 回
                  </span>
                </div>
                {s.runs > 0 ? (
                  <div className="row" style={{ gap: 24, marginTop: 10 }}>
                    <StatCell label="平均正答率" value={`${Math.round(s.avgAccuracy * 100)}%`} />
                    <StatCell label="最高" value={`${Math.round(s.bestAccuracy * 100)}%`} />
                    <StatCell label="最終" value={fmtDate(s.lastTs)} />
                  </div>
                ) : (
                  <p className="screen-sub" style={{ margin: '8px 0 0' }}>
                    まだ記録がありません。
                  </p>
                )}
              </div>
            );
          })}

          <button type="button" className="btn btn--danger btn--block" onClick={onClear}>
            統計を消去
          </button>
        </div>
      )}
    </Screen>
  );
}

function StatCell({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="mono" style={{ fontSize: '1.4rem', color: 'var(--gold-soft)' }}>
        {value}
      </div>
      <div className="screen-sub" style={{ margin: '2px 0 0' }}>
        {label}
      </div>
    </div>
  );
}
