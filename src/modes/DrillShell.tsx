import { useNav } from '../app/navigation';

export function accuracyClass(accuracy: number): string {
  if (accuracy >= 0.8) return 'result-accuracy--good';
  if (accuracy >= 0.5) return 'result-accuracy--mid';
  return 'result-accuracy--bad';
}

export function AccuracyBig({ accuracy }: { accuracy: number }) {
  return (
    <div className="result-head">
      <div className={`result-accuracy ${accuracyClass(accuracy)}`}>
        {Math.round(accuracy * 100)}
        <span style={{ fontSize: '1.4rem' }}>%</span>
      </div>
    </div>
  );
}

export function GridLegend() {
  return (
    <div className="legend">
      <span>
        <i className="sw-lit" />
        未出（点灯）
      </span>
      <span>
        <i className="sw-grayed" />
        出た（グレー）
      </span>
    </div>
  );
}

export function ResultLegend() {
  return (
    <div className="legend">
      <span>
        <i className="sw-ok" />
        正解
      </span>
      <span>
        <i className="sw-ng" />
        誤り
      </span>
    </div>
  );
}

export function ResultActions({ onRetry }: { onRetry: () => void }) {
  const { navigate } = useNav();
  return (
    <div className="stage-actions">
      <button
        type="button"
        className="btn btn--ghost btn--block"
        onClick={() => navigate({ name: 'home' })}
      >
        ホーム
      </button>
      <button type="button" className="btn btn--primary btn--block" onClick={onRetry}>
        もう一度
      </button>
    </div>
  );
}
