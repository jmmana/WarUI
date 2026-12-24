import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  createGrid,
  getEditor,
  getLabels,
  getRoot,
  getRow,
  setEditorValue,
} from './property-grid-test-utils.js';
import type { ChangeRecord, WarPropertyStore } from './property-grid-types.js';

setDevMode(false);

afterEach(() => {
  document.body.innerHTML = '';
});

const wait = (ms = 80) => new Promise((resolve) => setTimeout(resolve, ms));

/** A small observable store. */
function createStore(initial: object) {
  let state = initial;
  const listeners = new Set<() => void>();
  const updates: unknown[] = [];
  const set = (next: object) => {
    state = next;
    for (const listener of listeners) listener();
  };
  const store: WarPropertyStore = {
    getSnapshot: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    update: (path, value, info) => {
      updates.push({ path, value, ...info });
      const next = structuredClone(state) as Record<string, unknown>;
      let node = next;
      for (const key of path.slice(0, -1))
        node = node[key] as Record<string, unknown>;
      node[path.at(-1)!] = value;
      set(next);
    },
  };
  return { store, set, updates, listeners };
}

describe('PROP-A01-F14 computed', () => {
  it('recomputes only what reads the change, and reports cycles', async () => {
    const area = vi.fn(
      (r: { width: number; height: number }) => r.width * r.height,
    );
    const grid = await createGrid({
      value: { width: 4, height: 5, name: 'r', size: { w: 1 } },
      computed: [
        { key: 'area', get: area, deps: ['width', 'height'] },
        {
          key: 'wide',
          get: (r: { size: { w: number } }) => r.size.w,
          deps: ['size'],
        },
        { key: 'a', get: (r: { b: number }) => r.b },
        { key: 'b', get: (r: { a: number }) => r.a },
      ],
    });
    expect(getEditor(grid, 'area').value).toBe('20');
    expect(getEditor(grid, 'area').readOnly).toBe(true);
    expect(getRow(grid, 'a').textContent).toContain('Circular');
    const calls = area.mock.calls.length;
    await grid.setProperty('name', 'x');
    await grid.updateComplete;
    expect(area.mock.calls.length).toBe(calls);
    await grid.setProperty('size.w', 3);
    await grid.setProperty('width', 10);
    await grid.updateComplete;
    expect(getEditor(grid, 'area').value).toBe('50');
    expect(getEditor(grid, 'wide').value).toBe('3');
    grid.recomputeAll();
    await grid.updateComplete;
    expect(area.mock.calls.length).toBeGreaterThan(calls + 1);
  });
});

describe('PROP-A01-F15 outside changes', () => {
  it('reads again only on refresh of the subtree, or on each tick', async () => {
    const value = { a: { x: 1 }, b: 1 };
    const grid = await createGrid({ value, autoRefresh: 'none' });
    await grid.expandAll();
    value.a.x = 2;
    value.b = 2;
    grid.requestUpdate();
    await grid.updateComplete;
    expect(getEditor(grid, 'b').value).toBe('1');
    grid.refresh('a');
    await grid.updateComplete;
    expect(getEditor(grid, 'a', 'x').value).toBe('2');
    expect(getEditor(grid, 'b').value).toBe('1');
    grid.refreshIntervalMs = 50;
    grid.autoRefresh = 'interval';
    await wait(150);
    expect(getEditor(grid, 'b').value).toBe('2');
  });

  it.each(['keepEdit', 'takeExternal', 'prompt'] as const)(
    'resolves a conflict with %s',
    async (conflictPolicy) => {
      const value = { t: 'a' };
      const onConflict = vi.fn();
      const grid = await createGrid({ value, conflictPolicy, onConflict });
      const input = getEditor(grid, 't');
      input.focus();
      input.value = 'mine';
      input.dispatchEvent(
        new Event('input', { bubbles: true, composed: true }),
      );
      value.t = 'theirs';
      grid.value = value;
      await grid.updateComplete;
      await wait();
      expect(onConflict).toHaveBeenCalledOnce();
      expect(input.value).toBe(
        conflictPolicy === 'takeExternal' ? 'theirs' : 'mine',
      );
      const alert = getRoot(grid).querySelector('[part="conflict"]');
      expect(Boolean(alert)).toBe(conflictPolicy === 'prompt');
      alert?.querySelectorAll('button')[1]!.click();
      await grid.updateComplete;
      if (alert) expect(input.value).toBe('theirs');
    },
  );
});

describe('PROP-A01-F17 and F18 stores', () => {
  it('writes through the store with full paths and unsubscribes', async () => {
    const { store, set, updates, listeners } = createStore({
      layout: { x: 1 },
      style: 'a',
    });
    const grid = await createGrid({ store, selector: 'layout' });
    expect(getLabels(grid)).toEqual(['X']);
    await setEditorValue(grid, getEditor(grid, 'x'), '2');
    expect(updates).toMatchObject([{ path: ['layout', 'x'], value: 2 }]);
    set({ layout: { x: 9 }, style: 'b' });
    await grid.updateComplete;
    expect(getEditor(grid, 'x').value).toBe('9');
    grid.remove();
    expect(listeners.size).toBe(0);
  });

  it('PROP-A01-F18 keeps two grids in step without echo', async () => {
    const { store, updates } = createStore({ layout: { x: 1 } });
    const first = vi.fn<(value: unknown, record: ChangeRecord) => void>();
    const second = vi.fn();
    const grid = await createGrid(
      { store, selector: 'layout', changeOrigin: 'left', onValueChange: first },
      '<war-property-grid aria-label="Left"></war-property-grid><war-property-grid id="b" aria-label="Right"></war-property-grid>',
    );
    const other = document.querySelector<typeof grid>('#b')!;
    Object.assign(other, { store, onValueChange: second });
    await other.updateComplete;
    await other.expandAll();
    await grid.setProperty('x', 5);
    await other.updateComplete;
    expect(getEditor(other, 'layout', 'x').value).toBe('5');
    expect(first).toHaveBeenCalledOnce();
    expect(first.mock.calls[0]![1].changeOrigin).toBe('left');
    expect(second).not.toHaveBeenCalled();
    expect(updates).toHaveLength(1);
  });
});

describe('PROP-A01-F19 proxies', () => {
  const create = () => {
    const sets: string[] = [];
    let gets = 0;
    const target = { a: 1, hidden: 2 };
    const proxy = new Proxy(target, {
      get: (o, k) => {
        if (k === 'a') gets += 1;
        return Reflect.get(o, k) as unknown;
      },
      set: (o, k, v) => {
        sets.push(String(k));
        return Reflect.set(o, k, v);
      },
      ownKeys: () => ['a'],
    });
    return { proxy, sets, target, reads: () => gets };
  };

  it.each(['passthrough', 'snapshot'] as const)(
    '%s writes once through set',
    async (proxyMode) => {
      const { proxy, sets, target, reads } = create();
      const grid = await createGrid({ value: proxy, proxyMode });
      expect(getLabels(grid)).toEqual(['A']);
      await setEditorValue(grid, getEditor(grid, 'a'), '5');
      expect(sets).toEqual(['a']);
      expect(target.a).toBe(5);
      expect(grid.value).toBe(proxy);
      const before = reads();
      grid.requestUpdate();
      await grid.updateComplete;
      expect(reads() - before).toBeLessThanOrEqual(
        proxyMode === 'snapshot' ? 3 : 6,
      );
    },
  );

  it('shows an error for a revoked proxy', async () => {
    const { proxy, revoke } = Proxy.revocable({ a: 1 }, {});
    const grid = await createGrid({ value: proxy, proxyMode: 'passthrough' });
    revoke();
    grid.requestUpdate();
    await grid.updateComplete;
    expect(getRoot(grid).textContent).toContain('could not be read');
  });
});
