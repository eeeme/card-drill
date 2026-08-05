// モード定義の一覧。ルーティング・ホーム画面・統計で共有する。
// 後続モードは存在だけ意識し、UI/ロジックは作らない（ready:false）。
import { type ModeId } from '../storage/db';

export type ScreenId = ModeId | 'order' | 'nback' | 'counting' | 'sim';

export interface ModeMeta {
  id: ScreenId;
  no: number;
  title: string;
  desc: string;
  ready: boolean; // 初回スコープで実装済みか
}

export const MODES: readonly ModeMeta[] = [
  {
    id: 'memory',
    no: 1,
    title: '記憶',
    desc: '1枚ずつ出るカードをマーク込みで覚え、最後に再現する。',
    ready: true,
  },
  {
    id: 'remaining',
    no: 2,
    title: '残量把握',
    desc: '全量グリッドを見ながら、出たカードを追い、残りを当てる。',
    ready: true,
  },
  {
    id: 'probability',
    no: 3,
    title: '確率',
    desc: '残カードから次の1枚が条件を満たす確率を読む。',
    ready: true,
  },
  {
    id: 'quiz',
    no: 4,
    title: '残量クイズ',
    desc: '途中で止めて即答。「♥は残り何枚？」を制限時間内に。',
    ready: true,
  },
  {
    id: 'order',
    no: 5,
    title: '順序記憶',
    desc: '出た順番込みで答え合わせ。',
    ready: false,
  },
  {
    id: 'nback',
    no: 6,
    title: 'N-back / 直近想起',
    desc: 'N枚前は何だったかを問う。',
    ready: false,
  },
  {
    id: 'counting',
    no: 7,
    title: 'カウンティング',
    desc: 'running count を頭で更新し続ける。',
    ready: false,
  },
  {
    id: 'sim',
    no: 8,
    title: '実戦シミュ',
    desc: 'ブラックジャック等の文脈で残量把握を試す。',
    ready: false,
  },
];

export const READY_MODES = MODES.filter((m) => m.ready);

export function modeTitle(id: ScreenId): string {
  return MODES.find((m) => m.id === id)?.title ?? String(id);
}
