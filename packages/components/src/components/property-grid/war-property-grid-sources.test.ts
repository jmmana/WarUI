import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  createGrid,
  emitKey,
  getEditor,
  getLabels,
  getRoot,
  getRow,
  setEditorValue,
} from './property-grid-test-utils.js';
import type { WarPropertyStore } from './property-grid-types.js';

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
    const area = vi.fn((r: { width: number; height: number }) => r.width * r.height);
    const grid = await createGrid({
      value: { width: 4, height: 5, name: 'r', size: { w: 1 } },
      computed: [
        { key: 'area', get: area, deps: ['width', 'height'] },
        { key: 'wide', get: (r: { size: { w: number } }) => r.size.w, deps: ['size'] },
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
      input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      value.t = 'theirs';
      grid.value = value;
      await grid.updateComplete;
      await wait();
      expect(onConflict).toHaveBeenCalledOnce();
      expect(input.value).toBe(conflictPolicy === 'takeExternal' ? 'theirs' : 'mine');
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

  it('keeps two grids in step without echo', async () => {
    const { store, updates } = createStore({ layout: { x: 1 } });
    const first = vi.fn();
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

  it.each(['passthrough', 'snapshot'] as const)('%s writes once through set', async (proxyMode) => {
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
    expect(reads() - before).toBeLessThanOrEqual(proxyMode === 'snapshot' ? 3 : 6);
  });

  it('shows an error for a revoked proxy', async () => {
    const { proxy, revoke } = Proxy.revocable({ a: 1 }, {});
    const grid = await createGrid({ value: proxy, proxyMode: 'passthrough' });
    revoke();
    grid.requestUpdate();
    await grid.updateComplete;
    expect(getRoot(grid).textContent).toContain('could not be read');
  });
});

describe('PROP-A01-F20 Maps and Sets', () => {
  it('edits entries on copies, renames keys and refuses duplicates', async () => {
    const flags = new Map([['beta', true], ['dark', false]]);
    const tags = new Set(['a', 'b']);
    const onPropertyChange = vi.fn();
    const grid = await createGrid({
      value: { flags, tags, weak: new WeakMap() },
      collections: { mapKeyEditable: true },
      onPropertyChange,
    });
    await grid.expandAll();
    await grid.updateComplete;
    const boxes = getRoot(grid).querySelectorAll<HTMLInputElement>('[type="checkbox"]');
    boxes[0]!.click();
    await grid.updateComplete;
    const next = () => grid.value as { flags: Map<string, boolean>; tags: Set<string> };
    expect(next().flags.get('beta')).toBe(false);
    expect(flags.get('beta')).toBe(true);
    expect(onPropertyChange.mock.calls[0]![0].path).toEqual(['flags', { mapKey: 'beta' }]);
    const key = getRoot(grid).querySelector<HTMLInputElement>('input.key')!;
    expect(key.getAttribute('aria-label')).toBe('Key of beta');
    await setEditorValue(grid, key, 'alpha');
    expect([...next().flags.keys()]).toEqual(['alpha', 'dark']);
    await setEditorValue(grid, getEditor(grid, 'tags', '0'), 'b');
    expect([...next().tags]).toEqual(['a', 'b']);
    expect(getRow(grid, 'tags', '0').textContent).toContain('already exists');
    await setEditorValue(grid, getEditor(grid, 'tags', '0'), 'c');
    expect([...next().tags]).toEqual(['c', 'b']);
    expect([...tags]).toEqual(['a', 'b']);
    expect(getRow(grid, 'weak').textContent).toContain('WeakMap');
  });
});

describe('PROP-A01-F24 lazy values', () => {
  it('loads once, retries, aborts, times out and blocks writes', async () => {
    let fail = true;
    const signals: AbortSignal[] = [];
    const load = vi.fn((signal: AbortSignal) => {
      signals.push(signal);
      return wait(20).then(() => ({ n: 1 }));
    });
    const onLoadError = vi.fn();
    const grid = await createGrid({
      value: { good: null, bad: null, slow: null },
      descriptors: {
        good: { load },
        bad: { load: () => (fail ? Promise.reject(new Error('x')) : Promise.resolve({ m: 2 })) },
        slow: { load: () => new Promise(() => {}) },
      },
      loadTimeoutMs: 60,
      onLoadError,
    });
    await grid.expandToPath('good');
    await emitKey(grid, getRow(grid, 'good'), 'ArrowRight');
    expect(getRoot(grid).textContent).toContain('Loading');
    expect(await grid.setProperty('good.n', 9, { createMissing: true })).toBe(false);
    await wait(40);
    expect(getEditor(grid, 'good', 'n').value).toBe('1');
    await emitKey(grid, getRow(grid, 'good'), 'ArrowLeft');
    await emitKey(grid, getRow(grid, 'good'), 'ArrowRight');
    expect(load).toHaveBeenCalledOnce();
    await setEditorValue(grid, getEditor(grid, 'good', 'n'), '3');
    expect(grid.getProperty('good.n')).toBe(3);

    await emitKey(grid, getRow(grid, 'bad'), 'ArrowRight');
    await wait(20);
    expect(getRoot(grid).textContent).toContain('Could not load');
    fail = false;
    getRoot(grid).querySelector<HTMLButtonElement>('[part="retry"]')!.click();
    await wait(20);
    expect(getEditor(grid, 'bad', 'm').value).toBe('2');

    await emitKey(grid, getRow(grid, 'slow'), 'ArrowRight');
    await wait(100);
    expect(onLoadError).toHaveBeenCalledTimes(2);
  });

  it('aborts when the row closes', async () => {
    let signal: AbortSignal | undefined;
    const grid = await createGrid({
      value: { g: null },
      descriptors: {
        g: {
          load: (s) => {
            signal = s;
            return new Promise(() => {});
          },
        },
      },
    });
    await emitKey(grid, getRow(grid, 'g'), 'ArrowRight');
    await wait(10);
    await emitKey(grid, getRow(grid, 'g'), 'ArrowLeft');
    expect(signal!.aborted).toBe(true);
  });
});

describe('PROP-A01-F25 cycles', () => {
  it('links back, navigates and keeps shared objects shared', async () => {
    const shared = { n: 1 };
    const root: Record<string, unknown> = { a: { shared }, b: { shared } };
    (root.a as Record<string, unknown>).back = root;
    const onCycleDetected = vi.fn();
    const grid = await createGrid({ value: root, onCycleDetected });
    await grid.expandAll();
    await grid.updateComplete;
    const link = getRow(grid, 'a', 'back').querySelector<HTMLElement>('[role="link"]')!;
    expect(link.getAttribute('aria-label')).toContain('press Enter');
    expect(onCycleDetected).toHaveBeenCalledOnce();
    await grid.setProperty('a.shared.n', 2);
    const next = grid.value as Record<string, { shared: { n: number }; back?: unknown }>;
    expect(next.a!.shared).toBe(next.b!.shared);
    expect(next.b!.shared.n).toBe(2);
    expect(next.a!.back).toBe(next);
    expect(shared.n).toBe(1);
    expect(() => grid.getDiff('jsonPatch')).not.toThrow();
    grid.cycles = 'error';
    await grid.updateComplete;
    expect(getRow(grid, 'a', 'back').textContent).toContain('Circular reference');
    grid.cycles = 'expandLimit';
    grid.maxDepth = 4;
    await grid.expandAll();
    await grid.updateComplete;
    expect(getRow(grid, 'a', 'back', 'a')).toBeDefined();
  });
});

describe('PROP-A01-F26 diagnostics', () => {
  it('reports each mistake once, and nothing when off', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const onDiagnostic = vi.fn();
    const grid = await createGrid({
      value: { a: 1 },
      controlled: true,
      onDiagnostic,
      diagnostics: { enabled: false },
    });
    await wait(20);
    expect(onDiagnostic).not.toHaveBeenCalled();
    grid.diagnostics = { enabled: true, overlay: true };
    await wait(40);
    for (let i = 0; i < 4; i++) {
      grid.value = { a: 1 };
      await grid.updateComplete;
    }
    await wait(20);
    const codes = onDiagnostic.mock.calls.map((c) => c[0].code);
    expect(codes).toEqual(['PROP-BIND-001', 'PROP-BIND-003']);
    const dialog = () => getRoot(grid).querySelector<HTMLElement>('[role="dialog"]');
    expect(dialog()!.getAttribute('aria-label')).toBe('Binding diagnostics');
    await emitKey(grid, dialog()!, 'Escape');
    expect(dialog()).toBeNull();
    warn.mockRestore();
  });
});
