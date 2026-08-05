import { useNav } from '../app/navigation';
import { MODES } from '../modes/registry';
import './Home.css';

export function Home() {
  const { navigate } = useNav();
  return (
    <div className="screen">
      <header className="home-hero">
        <h1 className="home-title">card&#8202;-&#8202;drill</h1>
        <p className="home-tagline">
          場に出たカードと山の残量を、脳内で追う。
          <br />
          出た＝グレーアウト／未出＝点灯。
        </p>
      </header>

      <div className="home-modes">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`mode-card ${m.ready ? '' : 'mode-card--soon'}`}
            disabled={!m.ready}
            onClick={() => m.ready && navigate({ name: 'mode', mode: m.id })}
          >
            <span className="mode-card__no mono">{m.no}</span>
            <span className="mode-card__body">
              <span className="mode-card__title">
                {m.title}
                {!m.ready && <span className="mode-card__badge">準備中</span>}
              </span>
              <span className="mode-card__desc">{m.desc}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="home-foot">
        <button
          type="button"
          className="btn btn--ghost btn--block"
          onClick={() => navigate({ name: 'stats' })}
        >
          統計
        </button>
        <button
          type="button"
          className="btn btn--ghost btn--block"
          onClick={() => navigate({ name: 'support' })}
        >
          支援
        </button>
      </div>
    </div>
  );
}
