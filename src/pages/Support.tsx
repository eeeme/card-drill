import { Screen } from '../components/Screen';

export function Support() {
  return (
    <Screen
      title="支援"
      subtitle="このドリルは、効率を捨ててでも「自分の頭で覚える」を大事にしています。"
    >
      <div className="stack">
        <div className="panel stack">
          <p style={{ margin: 0, lineHeight: 1.9 }}>
            card-drill は、ヒントも自動補完もお助け表示もない、あえて不親切なアプリです。
            場に出たカードと山の残りを、あなた自身の頭で追いかける——その負荷そのものが価値だと信じています。
          </p>
          <p style={{ margin: 0, lineHeight: 1.9, color: 'var(--text-dim)' }}>
            サーバーも課金もありません。データはすべてこの端末の中だけにあります。
            続けてくれること、それ自体がいちばんの支援です。
          </p>
        </div>

        <div className="panel center stack">
          <div className="big-number">♠ ♥ ♦ ♣</div>
          <p className="screen-sub" style={{ margin: 0 }}>
            今日も一枚ずつ、灯りを消していきましょう。
          </p>
        </div>
      </div>
    </Screen>
  );
}
