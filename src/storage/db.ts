// IndexedDB の薄いラッパ。統計記録のみを扱う（設定は localStorage）。
// 依存を足さず素の IndexedDB を Promise 化する。

const DB_NAME = 'card-drill';
const DB_VERSION = 1;
const STORE_STATS = 'stats';

export type ModeId = 'memory' | 'remaining' | 'probability' | 'quiz';

export interface StatRecord {
  id?: number;
  mode: ModeId;
  ts: number; // 記録時刻（epoch ms）
  correct: number; // 正答数
  total: number; // 問題数
  accuracy: number; // 0..1
  durationMs: number; // 所要時間
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_STATS)) {
        const store = db.createObjectStore(STORE_STATS, { keyPath: 'id', autoIncrement: true });
        store.createIndex('by-mode', 'mode', { unique: false });
        store.createIndex('by-ts', 'ts', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function tx<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>) {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(store, mode);
        const request = fn(transaction.objectStore(store));
        transaction.oncomplete = () => resolve(request.result);
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
      }),
  );
}

export async function addStat(record: Omit<StatRecord, 'id'>): Promise<number> {
  try {
    return (await tx<IDBValidKey>(STORE_STATS, 'readwrite', (s) => s.add(record))) as number;
  } catch {
    // 統計が保存できなくてもドリル本体は続行させたい
    return -1;
  }
}

export async function allStats(): Promise<StatRecord[]> {
  try {
    const records = await tx<StatRecord[]>(STORE_STATS, 'readonly', (s) => s.getAll());
    return records.sort((a, b) => b.ts - a.ts);
  } catch {
    return [];
  }
}

export async function clearStats(): Promise<void> {
  try {
    await tx<undefined>(STORE_STATS, 'readwrite', (s) => s.clear());
  } catch {
    // noop
  }
}
