import { describe, expect, it } from 'vitest';
import { getPanes } from './document-area.js';
import type { DockLayout } from './layout.js';
import {
  createPaneStateStore,
  isSerializableState,
  type PaneStateDiagnostic,
} from './pane-state.js';

function logs(): DockLayout {
  return {
    root: {
      type: 'tabs',
      id: 'g',
      activePaneId: 'a',
      panes: [
        { id: 'a', kind: 'tool' },
        { id: 'b', kind: 'tool' },
        { id: 'c', kind: 'tool' },
      ],
    },
  };
}

const stateOf = (layout: DockLayout, id: string) =>
  getPanes(layout.root).find((p) => p.id === id)?.paneState;

describe('F20 collect', () => {
  it('calls getPaneState once per pane and stores the payloads', () => {
    const calls = new Map<string, number>();
    const store = createPaneStateStore({
      getPaneState: (id) => {
        calls.set(id, (calls.get(id) ?? 0) + 1);
        return { scrollTop: id.charCodeAt(0) };
      },
    });
    const { layout, diagnostics } = store.collect(logs(), { includePaneState: true });
    expect([...calls.entries()]).toEqual([
      ['a', 1],
      ['b', 1],
      ['c', 1],
    ]);
    expect(stateOf(layout, 'a')).toEqual({ scrollTop: 97 });
    expect(diagnostics).toEqual([]);
  });

  it('strips paneState and skips hooks when includePaneState is false', () => {
    let called = false;
    const store = createPaneStateStore({
      getPaneState: () => {
        called = true;
        return { x: 1 };
      },
    });
    const input = logs();
    (input.root.panes ?? [])[0]!.paneState = { old: true };
    const { layout } = store.collect(input, { includePaneState: false });
    expect(called).toBe(false);
    expect(stateOf(layout, 'a')).toBeUndefined();
    expect(stateOf(input, 'a')).toEqual({ old: true });
  });

  it('does not mutate the input layout', () => {
    const input = logs();
    const snapshot = JSON.stringify(input);
    createPaneStateStore({ getPaneState: () => ({ x: 1 }) }).collect(input);
    expect(JSON.stringify(input)).toBe(snapshot);
  });

  it('keeps the last known state of an unmounted pane', () => {
    let mounted = true;
    const store = createPaneStateStore({
      getPaneState: (id) => (id === 'b' && !mounted ? undefined : { id, n: 1 }),
    });
    store.collect(logs());
    mounted = false;
    const { layout } = store.collect(logs());
    expect(stateOf(layout, 'b')).toEqual({ id: 'b', n: 1 });
    store.updatePaneState('b', { pushed: true });
    expect(stateOf(store.collect(logs()).layout, 'b')).toEqual({ pushed: true });
    store.updatePaneState('b', undefined);
    expect(stateOf(store.collect(logs()).layout, 'b')).toBeUndefined();
  });

  it('skips a throwing hook and continues the save', () => {
    const store = createPaneStateStore({
      getPaneState: (id) => {
        if (id === 'b') throw new Error('boom');
        return { id };
      },
    });
    const { layout, diagnostics } = store.collect(logs());
    expect(stateOf(layout, 'a')).toEqual({ id: 'a' });
    expect(stateOf(layout, 'b')).toBeUndefined();
    expect(stateOf(layout, 'c')).toEqual({ id: 'c' });
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]).toMatchObject({ code: 'hook-error', paneId: 'b' });
  });
});

describe('F20 size and serializability', () => {
  it('omits oversized payloads and reports them', () => {
    const warnings: PaneStateDiagnostic[] = [];
    const big = { text: 'x'.repeat(100) };
    const store = createPaneStateStore({
      maxPaneStateBytes: 20,
      onWarning: (d) => warnings.push(d),
      getPaneState: (id) => (id === 'a' ? big : { n: 1 }),
    });
    const { layout, diagnostics } = store.collect(logs());
    expect(stateOf(layout, 'a')).toBeUndefined();
    expect(stateOf(layout, 'b')).toEqual({ n: 1 });
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]).toMatchObject({
      code: 'too-large',
      paneId: 'a',
      bytes: JSON.stringify(big).length,
    });
    expect(warnings).toEqual(diagnostics);
  });

  it('measures the limit in UTF-8 bytes', () => {
    const fits = createPaneStateStore({ maxPaneStateBytes: 5, getPaneState: () => '€' });
    expect(stateOf(fits.collect(logs()).layout, 'a')).toBe('€');
    const small = createPaneStateStore({ maxPaneStateBytes: 4, getPaneState: () => '€' });
    expect(small.collect(logs()).diagnostics[0]?.code).toBe('too-large');
  });

  it('rejects non-serializable payloads with a warning naming the pane', () => {
    const loop: Record<string, unknown> = {};
    loop.self = loop;
    const bad: Record<string, unknown> = {
      a: { fn: () => 1 },
      b: loop,
      c: new Date(),
    };
    const store = createPaneStateStore({});
    for (const [id, value] of Object.entries(bad)) store.updatePaneState(id, value);
    const { layout, diagnostics } = store.collect(logs());
    expect(diagnostics.map((d) => d.code)).toEqual([
      'not-serializable',
      'not-serializable',
      'not-serializable',
    ]);
    for (const d of diagnostics) expect(d.message).toContain(`"${d.paneId}"`);
    expect(getPanes(layout.root).every((p) => p.paneState === undefined)).toBe(true);
  });

  it('classifies values with isSerializableState', () => {
    expect(isSerializableState({ a: [1, 'x', null, true, { b: 2 }] })).toBe(true);
    expect(isSerializableState(Number.NaN)).toBe(false);
    expect(isSerializableState({ a: undefined })).toBe(false);
    expect(isSerializableState(new Map())).toBe(false);
    expect(isSerializableState(Symbol('s'))).toBe(false);
  });
});

describe('F20 round trip', () => {
  it('delivers the exact stored object after the pane mounted, once', () => {
    const states: Record<string, unknown> = {
      a: { scrollTop: 120, filter: 'error' },
      b: { scrollTop: 0, filter: '' },
      c: [1, 2, 3],
    };
    const saver = createPaneStateStore({ getPaneState: (id) => states[id] });
    const saved = JSON.parse(JSON.stringify(saver.collect(logs()).layout)) as DockLayout;

    const received: Array<[string, unknown]> = [];
    const restorer = createPaneStateStore({
      setPaneState: (id, state) => received.push([id, state]),
    });
    restorer.load(saved);
    expect(received).toEqual([]);
    for (const id of ['a', 'b', 'c']) expect(restorer.paneMounted(id)).toBe(true);
    expect(received).toEqual([
      ['a', states.a],
      ['b', states.b],
      ['c', states.c],
    ]);
    expect(restorer.paneMounted('a')).toBe(false);
  });

  it('does not deliver when includePaneState is false or the pane has no state', () => {
    const saved = createPaneStateStore({ getPaneState: () => ({ x: 1 }) }).collect(logs()).layout;
    let count = 0;
    const store = createPaneStateStore({ setPaneState: () => count++ });
    store.load(saved, { includePaneState: false });
    expect(store.paneMounted('a')).toBe(false);
    store.load(logs());
    expect(store.paneMounted('a')).toBe(false);
    expect(count).toBe(0);
  });

  it('keeps state for a placeholder pane and delivers it on hydration', () => {
    const saved = createPaneStateStore({ getPaneState: () => ({ scrollTop: 7 }) }).collect(logs()).layout;
    const received: unknown[] = [];
    const store = createPaneStateStore({ setPaneState: (_id, s) => received.push(s) });
    store.load(saved);
    // Pane shown as placeholder: nothing mounted, saving keeps the state.
    expect(stateOf(store.collect(saved).layout, 'a')).toEqual({ scrollTop: 7 });
    expect(received).toEqual([]);
    // Hydration: real content mounts.
    expect(store.paneMounted('a')).toBe(true);
    expect(received).toEqual([{ scrollTop: 7 }]);
  });

  it('reports a throwing setPaneState without throwing', () => {
    const warnings: PaneStateDiagnostic[] = [];
    const saved = createPaneStateStore({ getPaneState: () => ({ x: 1 }) }).collect(logs()).layout;
    const store = createPaneStateStore({
      setPaneState: () => {
        throw new Error('nope');
      },
      onWarning: (d) => warnings.push(d),
    });
    store.load(saved);
    expect(store.paneMounted('a')).toBe(false);
    expect(warnings[0]).toMatchObject({ code: 'hook-error', paneId: 'a' });
  });
});