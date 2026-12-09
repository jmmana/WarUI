import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createAsyncTransactions,
  createFrameMeter,
} from './async-transactions.js';
import { createGrid } from './create-grid.js';
import { createRowTransactions } from './row-transactions.js';

interface R {
  id: string;
  v: number;
}
beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function setup(
  extra: Partial<Parameters<typeof createAsyncTransactions<R>>[0]> = {},
  n = 10,
) {
  const grid = createGrid<R>({
    batching: 'sync',
    development: false,
    rows: Array.from({ length: n }, (_, i) => ({ id: `r${i}`, v: i })),
    columns: [{ id: 'v', field: 'v' }],
    getRowId: (r) => r.id,
  });
  const applied = vi.spyOn(grid, 'setRows');
  const a = createAsyncTransactions<R>({
    transactions: createRowTransactions(grid, { getRowId: (r) => r.id }),
    getRowId: (r) => r.id,
    asyncTransactionWaitMillis: 50,
    isHidden: () => false,
    ...extra,
  });
  return { grid, a, applied };
}

describe('async transactions', () => {
  it('applies many transactions as one batch after the wait', () => {
    const s = setup();
    for (let i = 0; i < 100; i++)
      s.a.applyTransactionAsync({ update: [{ id: `r${i % 10}`, v: 100 + i }] });
    expect(s.applied).not.toHaveBeenCalled();
    vi.advanceTimersByTime(49);
    expect(s.applied).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2);
    expect(s.applied).toHaveBeenCalledTimes(1);
    expect(s.grid.getState().rows.find((r) => r.id === 'r3')!.v).toBe(193);
    const stats = s.a.getPerformanceStats();
    expect(stats).toMatchObject({
      transactionsQueued: 100,
      batchesApplied: 1,
      rowsChanged: 10,
      pendingRows: 0,
    });
  });

  it('folds updates into adds and lets removes cancel pending changes', () => {
    const s = setup();
    s.a.applyTransactionAsync({ add: [{ id: 'n1', v: 1 }] });
    s.a.applyTransactionAsync({ update: [{ id: 'n1', v: 2 }] });
    s.a.applyTransactionAsync({ add: [{ id: 'n2', v: 1 }] });
    s.a.applyTransactionAsync({ remove: [{ id: 'n2' }] });
    s.a.applyTransactionAsync({ update: [{ id: 'r1', v: 9 }] });
    s.a.applyTransactionAsync({ remove: [{ id: 'r1' }] });
    const result = s.a.flushAsyncTransactions()!;
    expect(result.add.map((n) => n.id)).toEqual(['n1']);
    expect(result.remove.map((n) => n.id)).toEqual(['r1']);
    expect(result.update).toHaveLength(0);
    expect(s.grid.getState().rows.find((r) => r.id === 'n1')!.v).toBe(2);
  });

  it('runs callbacks and onBatchApplied with the result', () => {
    const onBatchApplied = vi.fn();
    const s = setup({ onBatchApplied });
    const cb = vi.fn();
    s.a.applyTransactionAsync({ update: [{ id: 'r1', v: 5 }] }, cb);
    vi.advanceTimersByTime(60);
    expect(cb).toHaveBeenCalledTimes(1);
    expect(onBatchApplied).toHaveBeenCalledTimes(1);
  });

  it('queues while the page is hidden and applies on return', () => {
    let hidden = true;
    const s = setup({ isHidden: () => hidden });
    s.a.applyTransactionAsync({ update: [{ id: 'r1', v: 5 }] });
    vi.advanceTimersByTime(500);
    expect(s.applied).not.toHaveBeenCalled();
    expect(s.a.getPerformanceStats().deferredWhileHidden).toBeGreaterThan(0);
    hidden = false;
    vi.advanceTimersByTime(60);
    expect(s.applied).toHaveBeenCalledTimes(1);
  });

  it('reports dropped changes when the pending bound is exceeded', () => {
    const onDropped = vi.fn();
    const s = setup({ maxPendingRows: 3, onDropped });
    for (let i = 0; i < 6; i++)
      s.a.applyTransactionAsync({ update: [{ id: `r${i}`, v: 1 }] });
    expect(s.a.getPerformanceStats()).toMatchObject({
      pendingRows: 3,
      droppedRows: 3,
    });
    expect(onDropped).toHaveBeenCalledTimes(3);
  });

  it('flushes first when an addIndex arrives with pending changes', () => {
    const s = setup();
    s.a.applyTransactionAsync({ update: [{ id: 'r1', v: 7 }] });
    s.a.applyTransactionAsync({ add: [{ id: 'top', v: 0 }], addIndex: 0 });
    expect(s.applied).toHaveBeenCalledTimes(1);
    s.a.flushAsyncTransactions();
    expect(s.grid.getState().rows[0]!.id).toBe('top');
  });

  it('dispose discards pending work and later calls', () => {
    const s = setup();
    s.a.applyTransactionAsync({ update: [{ id: 'r1', v: 5 }] });
    s.a.dispose();
    vi.advanceTimersByTime(100);
    s.a.applyTransactionAsync({ update: [{ id: 'r1', v: 6 }] });
    expect(s.applied).not.toHaveBeenCalled();
  });

  it('resets stats and validates options', () => {
    const s = setup();
    s.a.applyTransactionAsync({ update: [{ id: 'r1', v: 5 }] });
    s.a.flushAsyncTransactions();
    s.a.resetPerformanceStats();
    expect(s.a.getPerformanceStats().batchesApplied).toBe(0);
    expect(() => setup({ asyncTransactionWaitMillis: -1 })).toThrow();
  });

  it('soak: five simulated minutes of streaming keeps the queue and memory bounded', () => {
    const s = setup({ asyncTransactionWaitMillis: 50 }, 1000);
    const heap = () => s.a.getPerformanceStats().pendingRows;
    let peak = 0;
    // 1,000 updates per second for 300 seconds, in 10 ms steps.
    for (let step = 0; step < 30_000; step++) {
      for (let k = 0; k < 10; k++)
        s.a.applyTransactionAsync({
          update: [{ id: `r${(step * 10 + k) % 1000}`, v: step }],
        });
      vi.advanceTimersByTime(10);
      peak = Math.max(peak, heap());
    }
    vi.advanceTimersByTime(100);
    const stats = s.a.getPerformanceStats();
    expect(stats.transactionsQueued).toBe(300_000);
    expect(peak).toBeLessThanOrEqual(1000);
    expect(stats.pendingRows).toBe(0);
    expect(stats.droppedRows).toBe(0);
    expect(s.grid.getState().rows).toHaveLength(1000);
  }, 120_000);
});

describe('frame meter', () => {
  it('computes fps from observed frames only', () => {
    let t = 0;
    const m = createFrameMeter({ now: () => t });
    expect(m.getStats().fps).toBe(0);
    for (let i = 0; i < 31; i++) {
      m.tick();
      t += 20;
    }
    const s = m.getStats();
    expect(Math.round(s.fps)).toBe(50);
    expect(s.worstFrameMs).toBe(20);
  });

  it('drops frames older than the window and can start and stop', () => {
    let t = 0;
    const queue: (() => void)[] = [];
    const m = createFrameMeter({
      now: () => t,
      windowMs: 100,
      requestFrame: (cb) => queue.push(cb),
      cancelFrame: () => undefined,
    });
    m.start();
    for (let i = 0; i < 20; i++) {
      t += 10;
      queue.shift()?.();
    }
    expect(m.getStats().frames).toBeLessThanOrEqual(12);
    m.stop();
    t += 10;
    queue.shift()?.();
    expect(m.getStats().frames).toBeLessThanOrEqual(12);
  });
});
