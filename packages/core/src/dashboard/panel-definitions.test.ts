// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  dashboardBodyOverflow,
  dashboardChromeParts,
  dashboardContentCache,
  dashboardCreateTypeRegistry,
  dashboardGuardContent,
  dashboardHeaderModel,
  dashboardLazyGate,
  dashboardLifecycle,
  dashboardLoadContent,
  dashboardNesting,
  dashboardNormalizeDefinitions,
  dashboardPanelAria,
  dashboardPanelOps,
  dashboardParsePanelAttrs,
  dashboardRefresher,
  dashboardRenderContent,
  dashboardResizeNotifier,
  dashboardRestoreDefinitions,
  dashboardSerializeDefinitions,
  dashboardSplitActions,
  type DashboardContentState,
} from './panel-definitions.js';

describe('definitions', () => {
  it('parses markup attributes with 1-based col and row', () => {
    expect(
      dashboardParsePanelAttrs({
        'panel-id': 'a',
        col: '3',
        row: '2',
        width: '4',
        height: '2',
      }),
    ).toEqual({ id: 'a', x: 2, y: 1, w: 4, h: 2 });
  });
  it('renames duplicates, auto-places and clamps', () => {
    const r = dashboardNormalizeDefinitions(
      [
        { id: 'a', w: 6, h: 1 },
        { id: 'a', w: 6, h: 1 },
        { id: 'b', w: 20, h: 1, maxW: 4 },
        { id: '' },
      ],
      { columns: 12 },
    );
    expect(r.panels.map((p) => p.id)).toEqual(['a', 'a-2', 'b']);
    expect(r.panels.find((p) => p.id === 'b')?.w).toBe(4);
    expect(r.panels.find((p) => p.id === 'a-2')?.x).toBe(6);
    expect(r.issues.map((i) => i.code)).toEqual(
      expect.arrayContaining([
        'duplicate-id',
        'missing-id',
        'constrained',
        'auto-placed',
      ]),
    );
  });
  it('rejects duplicates when asked and flags unknown types', () => {
    const r = dashboardNormalizeDefinitions(
      [{ id: 'a', type: 'zz' }, { id: 'a' }],
      { columns: 4, duplicates: 'reject', knownTypes: ['chart'] },
    );
    expect(r.panels).toHaveLength(1);
    expect(r.issues.map((i) => i.code)).toEqual(
      expect.arrayContaining(['duplicate-id', 'unknown-type']),
    );
  });
  it('moves out-of-range explicit positions', () => {
    const r = dashboardNormalizeDefinitions(
      [{ id: 'a', x: 11, y: 0, w: 4, h: 1 }],
      { columns: 12 },
    );
    expect(r.panels[0]?.x).toBe(0);
    expect(r.issues[0]?.code).toBe('out-of-range');
  });
});

describe('registry and ops', () => {
  it('applies type defaults under explicit values', () => {
    const reg = dashboardCreateTypeRegistry();
    reg.register({
      name: 'kpi',
      defaults: { w: 2, title: 'KPI' },
      render: (d) => `<b>${d.title ?? ''}</b>`,
    });
    expect(() => reg.register({ name: 'kpi', render: () => '' })).toThrow();
    expect(reg.resolve({ id: 'x', type: 'kpi', w: 3 })).toMatchObject({
      w: 3,
      title: 'KPI',
    });
    expect(reg.render({ id: 'x', type: 'kpi' })).toBe('<b>KPI</b>');
    expect(reg.names()).toEqual(['kpi']);
  });
  it('adds, removes and updates immutably', () => {
    const base = [{ id: 'a' }];
    const ops = dashboardPanelOps(base);
    expect(ops.add({ id: 'b' })).toHaveLength(2);
    expect(() => ops.add({ id: 'a' })).toThrow();
    expect(ops.update('a', { title: 'T', id: 'zzz' })[0]).toEqual({
      id: 'a',
      title: 'T',
    });
    expect(ops.remove('a')).toEqual([]);
    expect(base).toHaveLength(1);
  });
});

describe('chrome and content', () => {
  it('hides empty headers and splits actions', () => {
    expect(dashboardHeaderModel({ id: 'a' }).visible).toBe(false);
    expect(dashboardHeaderModel({ id: 'a', title: 'T' }).visible).toBe(true);
    const s = dashboardSplitActions(
      [
        { id: '1', label: '1' },
        { id: '2', label: '2' },
        { id: '3', label: '3', overflow: true },
      ],
      1,
    );
    expect(s.visible.map((a) => a.id)).toEqual(['1']);
    expect(s.overflow.map((a) => a.id)).toEqual(['2', '3']);
  });
  it('maps overflow and chrome', () => {
    expect(dashboardBodyOverflow('hidden')).toBe('hidden');
    expect(dashboardBodyOverflow('nope')).toBe('scroll');
    expect(dashboardChromeParts('headerless').header).toBe(false);
    expect(dashboardChromeParts('flat').border).toBe(false);
  });
  it('renders templates and functions', () => {
    expect(
      dashboardRenderContent('Hi {{user.name}} {{missing}}!', {
        user: { name: 'Ana' },
      }),
    ).toBe('Hi Ana !');
    expect(dashboardRenderContent((c) => `n=${String(c['n'])}`, { n: 2 })).toBe(
      'n=2',
    );
  });
  it('guards failing content', () => {
    const r = dashboardGuardContent(
      () => {
        throw new Error('boom');
      },
      (e) => `fallback:${e}`,
    );
    expect(r).toEqual({ html: 'fallback:boom', failed: true });
    expect(
      dashboardGuardContent(
        () => 'ok',
        () => '',
      ).failed,
    ).toBe(false);
  });
  it('builds aria with overrides', () => {
    expect(dashboardPanelAria({ id: 'a' })).toEqual({
      role: 'region',
      'aria-label': 'a',
    });
    expect(
      dashboardPanelAria({ id: 'a', title: 'T', aria: { role: 'group' } }),
    ).toEqual({ role: 'group', 'aria-label': 'T' });
  });
});

describe('async behaviour', () => {
  it('loads lazily once', async () => {
    let calls = 0;
    const g = dashboardLazyGate(() => Promise.resolve(++calls));
    expect(g.loaded).toBe(false);
    await g.visible();
    await g.visible();
    expect(calls).toBe(1);
  });
  it('reports loading, ready, empty and error', async () => {
    const seen: string[] = [];
    const on = (s: DashboardContentState<number[]>): void =>
      void seen.push(s.status);
    await dashboardLoadContent(() => Promise.resolve([1]), on);
    await dashboardLoadContent(() => Promise.resolve([]), on);
    const e = await dashboardLoadContent<number[]>(
      () => Promise.reject(new Error('x')),
      on,
    );
    expect(seen).toEqual([
      'loading',
      'ready',
      'loading',
      'empty',
      'loading',
      'error',
    ]);
    expect(e).toEqual({ status: 'error', error: 'x' });
  });
  it('refreshes on a timer and stops', async () => {
    let fn: (() => void) | undefined;
    let cleared = false;
    let n = 0;
    const r = dashboardRefresher(() => void n++, 1000, {
      setInterval: (f) => ((fn = f), 1),
      clearInterval: () => void (cleared = true),
    });
    r.start();
    r.start();
    fn?.();
    await r.now();
    expect(n).toBe(1);
    await new Promise((res) => setTimeout(res, 0));
    await r.now();
    expect(n).toBe(2);
    r.stop();
    expect(cleared && !r.active).toBe(true);
  });
  it('notifies resize only on change', () => {
    const got: string[] = [];
    const n = dashboardResizeNotifier(
      (id, s) => void got.push(`${id}:${s.w}x${s.h}`),
    );
    expect([n('a', 100.2, 50), n('a', 100, 50), n('a', 120, 50)]).toEqual([
      true,
      false,
      true,
    ]);
    expect(got).toEqual(['a:100x50', 'a:120x50']);
  });
});

describe('lifecycle and cache', () => {
  it('runs hooks in order', () => {
    const l = dashboardLifecycle({});
    l.show();
    l.mount();
    l.show();
    l.resize();
    l.destroy();
    l.destroy();
    expect(l.log).toEqual(['mount', 'show', 'resize', 'hide', 'destroy']);
    expect(l.state).toBe('destroyed');
  });
  it('keeps or destroys content', () => {
    const k = dashboardContentCache('keep-alive');
    k.set('a', 'x');
    k.hide('a');
    const d = dashboardContentCache('destroy');
    d.set('a', 'x');
    d.hide('a');
    expect([k.get('a'), d.get('a')]).toEqual(['x', undefined]);
  });
});

describe('serialization and nesting', () => {
  it('round-trips content references', () => {
    const json = dashboardSerializeDefinitions([
      { id: 'a', contentRef: 'r1', children: [{ id: 'c', contentRef: 'r2' }] },
    ]);
    const out = dashboardRestoreDefinitions(
      json,
      (r) => ({ r1: 'one', r2: 'two' })[r],
    );
    expect(out[0]?.content).toBe('one');
    expect(out[0]?.children?.[0]?.content).toBe('two');
  });
  it('measures depth and duplicates', () => {
    const tree = [
      { id: 'a', children: [{ id: 'b', children: [{ id: 'a' }] }] },
    ];
    expect(dashboardNesting(tree, 3)).toEqual({
      depth: 3,
      ok: false,
      duplicates: ['a'],
    });
    expect(dashboardNesting(tree.slice(0, 0)).ok).toBe(true);
  });
});
