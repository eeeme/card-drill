import { Screen } from '../components/Screen';
import { modeTitle, type ScreenId } from './registry';

export function ComingSoon({ mode }: { mode: ScreenId }) {
  return (
    <Screen title={modeTitle(mode)} subtitle="このモードは後続スコープです。">
      <div className="panel center">
        <p style={{ lineHeight: 1.8 }}>準備中です。初回スコープのモードからお楽しみください。</p>
      </div>
    </Screen>
  );
}
