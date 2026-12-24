import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  createGrid,
  emitKey,
  getEditor,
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

describe('PROP-A01-F20 Maps and Sets', () => {
  it('edits entries on copies, renames keys and refuses duplicates', async () => {
    const flags = new Map([
      ['beta', true],
      ['dark', false],
    ]);
    const tags = new Set(['a', 'b']);
    const onPropertyChange = vi.fn<(record: ChangeRecord) => void>();
    const grid = await createGrid({
      value: { flags, tags, weak: new WeakMap() },
      collections: { mapKeyEditable: true },
      onPropertyChange,
    });
    await grid.expandAll();
    await grid.updateComplete;
    const boxes =
      getRoot(grid).querySelectorAll<HTMLInputElement>('[type="checkbox"]');
    boxes[0]!.click();
    await grid.updateComplete;
    const next = () =>
      grid.value as { flags: Map<string, boolean>; tags: Set<string> };
    expect(next().flags.get('beta')).toBe(false);
    expect(flags.get('beta')).toBe(true);
    expect(onPropertyChange.mock.calls[0]![0].path).toEqual([
      'flags',
      { mapKey: 'beta' },
    ]);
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
        bad: {
          load: () =>
            fail ? Promise.reject(new Error('x')) : Promise.resolve({ m: 2 }),
        },
        slow: { load: () => new Promise(() => {}) },
      },
      loadTimeoutMs: 60,
      onLoadError,
    });
    await grid.expandToPath('good');
    await emitKey(grid, getRow(grid, 'good'), 'ArrowRight');
    expect(getRoot(grid).textContent).toContain('Loading');
    expect(await grid.setProperty('good.n', 9, { createMissing: true })).toBe(
      false,
    );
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
    const link = getRow(grid, 'a', 'back').querySelector<HTMLElement>(
      '[role="link"]',
    )!;
    expect(link.getAttribute('aria-label')).toContain('press Enter');
    expect(onCycleDetected).toHaveBeenCalledOnce();
    await grid.setProperty('a.shared.n', 2);
    const next = grid.value as Record<
      string,
      { shared: { n: number }; back?: unknown }
    >;
    expect(next.a!.shared).toBe(next.b!.shared);
    expect(next.b!.shared.n).toBe(2);
    expect(next.a!.back).toBe(next);
    expect(shared.n).toBe(1);
    expect(() => grid.getDiff('jsonPatch')).not.toThrow();
    grid.cycles = 'error';
    await grid.updateComplete;
    expect(getRow(grid, 'a', 'back').textContent).toContain(
      'Circular reference',
    );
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
    const onDiagnostic = vi.fn<(entry: { code: string }) => void>();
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
    const dialog = () =>
      getRoot(grid).querySelector<HTMLElement>('[role="dialog"]');
    expect(dialog()!.getAttribute('aria-label')).toBe('Binding diagnostics');
    await emitKey(grid, dialog()!, 'Escape');
    expect(dialog()).toBeNull();
    warn.mockRestore();
  });
});

describe('PROP-A01 acceptance points found on review', () => {
  it('keeps a store history and announces outside changes', async () => {
    const { store, set } = createStore({ n: 1 });
    const grid = await createGrid({ store });
    await grid.setProperty('n', 2);
    await grid.updateComplete;
    expect(grid.canUndo).toBe(true);
    getRow(grid, 'n').focus();
    set({ n: 7 });
    await grid.updateComplete;
    await wait();
    expect(document.body.textContent).toContain('N changed to 7');
  });

  it('compares Maps by content, edits a RegExp and shows typed arrays', async () => {
    const grid = await createGrid({
      value: { m: new Map([['a', 1]]), r: /a+/g, t: new Uint8Array([1, 2]) },
    });
    await grid.setProperty('m.a', 2);
    expect(grid.isDirty).toBe(true);
    await grid.setProperty('m.a', 1);
    expect(grid.isDirty).toBe(false);
    await setEditorValue(grid, getEditor(grid, 'r'), '/b/i');
    expect((grid.value as { r: RegExp }).r.flags).toBe('i');
    expect(getRow(grid, 't').textContent).toContain('Uint8Array [1,2]');
  });

  it('survives cycles with branches, and blocks a loading property', async () => {
    const node: Record<string, unknown> = { g: null };
    node.a = node;
    node.b = node;
    const grid = await createGrid({
      value: node,
      cycles: 'expandLimit',
      descriptors: { g: { lazyChildren: () => new Promise(() => {}) } },
    });
    await grid.setProperty('a.a.g', 1);
    expect(grid.getDiff('mergePatch')).toBeDefined();
    await emitKey(grid, getRow(grid, 'g'), 'ArrowRight');
    await wait(10);
    expect(await grid.setProperty('g', 5)).toBe(false);
  });
});
