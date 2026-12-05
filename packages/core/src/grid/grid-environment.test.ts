// @vitest-environment node
import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import {
  createGridEnvironment,
  type GridEventTarget,
} from './grid-environment.js';

interface Row {
  id: string;
  n: number;
}
const shared: readonly Row[] = Object.freeze(
  Array.from({ length: 30 }, (_, i) =>
    Object.freeze({ id: `r${i}`, n: 30 - i }),
  ),
);
const make = (extra: object = {}) =>
  createGrid<Row>({
    batching: 'sync',
    rows: shared,
    columns: [
      { id: 'id', field: 'id', sortable: true },
      { id: 'n', field: 'n', sortable: true },
    ],
    getRowId: (row) => row.id,
    ...extra,
  });

it('imports and creates a grid in Node without window, document or navigator', async () => {
  expect(typeof window).toBe('undefined');
  expect(typeof document).toBe('undefined');
  await import('../index.js');
  const env = createGridEnvironment();
  expect(env.isServer()).toBe(true);
  const api = make({ environment: env });
  api.setSort([{ columnId: 'n', direction: 'asc' }]);
  expect(api.getVisibleRows()[0]?.id).toBe('r29');
  api.dispose();
});

it('generates unique ids and validates a supplied id for uniqueness', () => {
  const env = createGridEnvironment();
  const a = make({ environment: env });
  const b = make({ environment: env });
  expect(a.getInstanceId()).not.toBe(b.getInstanceId());
  const named = make({ environment: env, instanceId: 'orders' });
  expect(named.getInstanceId()).toBe('orders');
  expect(() => make({ environment: env, instanceId: 'orders' })).toThrow(
    /duplicate instance id/,
  );
  expect(() => make({ environment: env, instanceId: ' ' })).toThrow();
  named.dispose();
  expect(() => make({ environment: env, instanceId: 'orders' })).not.toThrow();
});

it('a failed construction does not leak its instance id (hot reload re-creates instances)', () => {
  const env = createGridEnvironment();
  expect(() =>
    make({ environment: env, instanceId: 'hmr', columns: [{ id: '' }] }),
  ).toThrow();
  expect(env.getInstanceIds()).toEqual([]);
  for (let i = 0; i < 3; i++)
    make({ environment: env, instanceId: 'hmr' }).dispose();
  expect(env.getInstanceIds()).toEqual([]);
});

it('12 instances sharing one dataset stay isolated and never mutate shared rows', () => {
  const env = createGridEnvironment();
  const grids = Array.from({ length: 12 }, () => make({ environment: env }));
  grids[3]?.setSort([{ columnId: 'n', direction: 'asc' }]);
  grids[3]?.selectRows(['r1']);
  grids[5]?.setSort([{ columnId: 'id', direction: 'desc' }]);
  expect(grids[3]?.getVisibleRows()[0]?.id).toBe('r29');
  expect(grids[5]?.getVisibleRows()[0]?.id).toBe('r9');
  for (const [i, g] of grids.entries()) {
    if (i !== 3 && i !== 5) {
      expect(g.getSortModel()).toEqual([]);
      expect(g.getVisibleRows()[0]?.id).toBe('r0');
    }
    if (i !== 3) expect(g.getState().selection.rowIds).toEqual([]);
  }
  expect(shared[0]?.id).toBe('r0');
  expect(Object.isFrozen(shared)).toBe(true);
  expect(new Set(grids.map((g) => g.getInstanceId())).size).toBe(12);
  grids[2]?.dispose();
  grids[3]?.setSort([]);
  expect(grids[3]?.getVisibleRows()[0]?.id).toBe('r0');
  expect(env.getInstanceIds()).toHaveLength(11);
});

const fakeTarget = () => {
  const map = new Map<string, Set<(e: Event) => void>>();
  const target: GridEventTarget & {
    fire(type: string): void;
    count(): number;
  } = {
    addEventListener: (t, l) => {
      if (!map.has(t)) map.set(t, new Set());
      map.get(t)?.add(l);
    },
    removeEventListener: (t, l) => void map.get(t)?.delete(l),
    fire: (t) => map.get(t)?.forEach((l) => l(undefined as unknown as Event)),
    count: () => [...map.values()].reduce((n, s) => n + s.size, 0),
  };
  return target;
};

it('shared global listeners are removed only when the last instance releases', () => {
  const env = createGridEnvironment();
  const target = fakeTarget();
  const a = vi.fn();
  const b = vi.fn();
  const releaseA = env.acquireListener(target, 'resize', a);
  const releaseB = env.acquireListener(target, 'resize', b);
  expect(target.count()).toBe(1);
  expect(env.getNativeListenerCount()).toBe(1);
  target.fire('resize');
  expect([a.mock.calls.length, b.mock.calls.length]).toEqual([1, 1]);
  releaseA();
  releaseA();
  expect(target.count()).toBe(1);
  target.fire('resize');
  expect([a.mock.calls.length, b.mock.calls.length]).toEqual([1, 2]);
  releaseB();
  expect(target.count()).toBe(0);
  expect(env.getNativeListenerCount()).toBe(0);
});

it('listeners on different targets (iframes) are counted independently', () => {
  const env = createGridEnvironment();
  const frameA = fakeTarget();
  const frameB = fakeTarget();
  const r1 = env.acquireListener(frameA, 'resize', () => undefined);
  const r2 = env.acquireListener(frameB, 'resize', () => undefined);
  expect(env.getNativeListenerCount()).toBe(2);
  r1();
  expect(frameA.count()).toBe(0);
  expect(frameB.count()).toBe(1);
  r2();
});

it('warns once when two grids share an accessible name and clears on dispose', () => {
  const env = createGridEnvironment();
  const warnings: string[] = [];
  const onWarning = (m: string) => void warnings.push(m);
  const a = make({
    environment: env,
    accessibleName: 'Orders',
    onWarning,
    development: true,
  });
  expect(warnings).toEqual([]);
  const b = make({
    environment: env,
    accessibleName: 'Orders',
    onWarning,
    development: true,
  });
  expect(warnings).toHaveLength(1);
  expect(warnings[0]).toContain('Orders');
  make({
    environment: env,
    accessibleName: 'Orders',
    onWarning,
    development: true,
  });
  expect(warnings).toHaveLength(1);
  a.dispose();
  b.dispose();
  make({
    environment: env,
    accessibleName: 'Distinct',
    onWarning,
    development: true,
  });
  expect(warnings).toHaveLength(1);
});
