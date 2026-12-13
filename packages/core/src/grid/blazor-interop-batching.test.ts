import { describe, expect, it } from 'vitest';
import {
  GridInteropBatcher,
  gridDiffFields,
  type GridInteropTx,
} from './blazor-interop-batching.js';

describe('interop batching', () => {
  it('one message per frame, order preserved', () => {
    const b = new GridInteropBatcher();
    b.applyTransactionAsync([{ id: 1 }], [], []);
    b.applyTransactionAsync([], [{ key: '1', changes: { v: 2 } }], []);
    b.applyTransactionAsync([], [], ['1']);
    const msgs = b.flushFrame();
    expect(msgs).toHaveLength(1);
    expect(
      (JSON.parse(msgs[0] ?? '[]') as GridInteropTx[]).map((t) => t.seq),
    ).toEqual([1, 2, 3]);
    expect(b.flushFrame()).toEqual([]);
  });
  it('payload only changed fields', () =>
    expect(gridDiffFields({ a: 1, b: 2 }, { a: 1, b: 3 })).toEqual({ b: 3 }));
  it('splits under the max size', () => {
    const b = new GridInteropBatcher(200);
    for (let i = 0; i < 10; i += 1)
      b.applyTransactionAsync([{ id: i, pad: 'x'.repeat(50) }], [], []);
    const msgs = b.flushFrame();
    expect(msgs.length).toBeGreaterThan(1);
    expect(msgs.every((m) => m.length <= 400)).toBe(true);
    const seqs = msgs.flatMap((m) =>
      (JSON.parse(m) as GridInteropTx[]).map((t) => t.seq),
    );
    expect(seqs).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });
});
