import { describe, expect, it } from 'vitest';
import {
  createOfflineQueue,
  type OfflineQueueStorage,
} from './offline-queue.js';

const memory = (): OfflineQueueStorage & { data: Map<string, string> } => {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  };
};

describe('offline queue', () => {
  it('sends edits in order and empties the queue', async () => {
    const sent: string[] = [];
    const q = createOfflineQueue({
      send: (e) => {
        sent.push(e.rowId);
        return Promise.resolve();
      },
    });
    q.enqueue('a', { x: 1 });
    q.enqueue('b', { x: 2 });
    expect(await q.flush()).toEqual({ sent: 2, dropped: [], remaining: 0 });
    expect(sent).toEqual(['a', 'b']);
  });
  it('stops at a transient failure, counts attempts and resumes later', async () => {
    let fail = true;
    const q = createOfflineQueue({
      send: () =>
        fail ? Promise.reject(new Error('offline')) : Promise.resolve(),
    });
    q.enqueue('a', {});
    q.enqueue('b', {});
    expect(await q.flush()).toMatchObject({ sent: 0, remaining: 2 });
    expect(q.items[0]!.attempts).toBe(1);
    fail = false;
    expect(await q.flush()).toMatchObject({ sent: 2, remaining: 0 });
  });
  it('drops permanent failures and continues', async () => {
    const q = createOfflineQueue({
      send: (e) =>
        e.rowId === 'bad'
          ? Promise.reject(new Error('422'))
          : Promise.resolve(),
      isPermanent: (e) => (e as Error).message === '422',
    });
    q.enqueue('bad', {});
    q.enqueue('good', {});
    const r = await q.flush();
    expect(r.sent).toBe(1);
    expect(r.dropped.map((d) => d.rowId)).toEqual(['bad']);
  });
  it('persists across instances and shares one flush', async () => {
    const storage = memory();
    const a = createOfflineQueue({
      send: () => Promise.reject(new Error('x')),
      storage,
    });
    a.enqueue('a', { v: 1 });
    const b = createOfflineQueue({ send: () => Promise.resolve(), storage });
    expect(b.items).toHaveLength(1);
    const [r1, r2] = await Promise.all([b.flush(), b.flush()]);
    expect(r1).toBe(r2);
    expect(JSON.parse(storage.data.get('war-grid-offline-queue')!)).toEqual([]);
    storage.data.set('war-grid-offline-queue', 'not json');
    expect(
      createOfflineQueue({ send: () => Promise.resolve(), storage }).items,
    ).toEqual([]);
  });
});
