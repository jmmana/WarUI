import { expect, test } from 'vitest';
import {
  DIAGRAM_CSS_PARTS,
  DiagramAdapterLifecycle,
  DiagramExternalStore,
  DiagramInstanceRegistry,
  DiagramModuleRegistry,
  diagramApplyChangeSet,
  diagramAtom,
  diagramAttributeToOption,
  diagramCheckPayload,
  diagramConstraintValidity,
  diagramContextPrefs,
  diagramCreateInstance,
  diagramDiff,
  diagramEventMatrix,
  diagramEventName,
  diagramFormValue,
  diagramIsServer,
  diagramNodeSlot,
  diagramOverhead,
  diagramPassingMode,
  diagramReduce,
  diagramServerPlaceholder,
  diagramStaticSvg,
  diagramTokenVar,
  diagramUnwrap,
} from './integration.js';

test('lifecycle, factory, attributes, event names, store', () => {
  const lc = new DiagramAdapterLifecycle();
  expect([
    lc.go('updating'),
    lc.go('mounted'),
    lc.go('updating'),
    lc.go('mounted'),
    lc.go('suspended'),
    lc.go('mounted'),
    lc.go('destroyed'),
    lc.go('mounted'),
  ]).toEqual([false, true, true, true, true, true, true, false]);
  expect(() => diagramCreateInstance(null)).toThrow();
  const inst = diagramCreateInstance({}, { zoom: 1 });
  inst.update({ zoom: 2 });
  expect(inst.options).toEqual({ zoom: 2 });
  expect(inst.lifecycle.history).toEqual([
    'created',
    'mounted',
    'updating',
    'mounted',
  ]);
  expect(inst.destroy()).toBe(true);
  expect([
    diagramAttributeToOption('snap-to-grid', ''),
    diagramAttributeToOption('zoom', '2.5'),
    diagramAttributeToOption('x', 'false'),
    diagramAttributeToOption('label', 'Hi'),
    diagramAttributeToOption('y', null),
  ]).toEqual([
    ['snapToGrid', true],
    ['zoom', 2.5],
    ['x', false],
    ['label', 'Hi'],
    ['y', false],
  ]);
  expect(diagramEventMatrix(['nodeSelect']).nodeSelect).toEqual({
    web: 'nodeselect',
    react: 'onNodeSelect',
    angular: '(nodeSelect)',
    vue: '@node-select',
    svelte: 'on:nodeselect',
    'custom-element': 'war-node-select',
  });
  expect(diagramEventName('zoom', 'react')).toBe('onZoom');
  const s = new DiagramExternalStore({ a: 1, b: 2 });
  let n = 0;
  const sel = s.select((v) => v.a);
  const off = sel.subscribe(() => n++);
  s.set({ a: 5, b: 2 });
  expect([sel.getSnapshot(), n]).toEqual([5, 1]);
  s.set(s.getSnapshot());
  expect(n).toBe(1);
  off();
  s.set({ a: 6, b: 2 });
  expect(n).toBe(1);
  expect(diagramUnwrap({ a: [1] })).toEqual({ a: [1] });
  expect(
    diagramNodeSlot(
      { id: 'a', x: 1, y: 2, width: 3, height: 4 },
      (x) => `<b>${x.id}</b>`,
    ),
  ).toEqual({
    id: 'a',
    box: { x: 1, y: 2, width: 3, height: 4 },
    content: '<b>a</b>',
  });
});
test('ssr, modules, change sets, forms, atoms', async () => {
  expect(diagramIsServer({})).toBe(true);
  expect(diagramIsServer({ window: {}, document: {} })).toBe(false);
  expect(diagramServerPlaceholder(10, 5).hydrate).toBe(true);
  const svg = diagramStaticSvg(
    [
      { id: 'a', x: 0, y: 0, width: 100, height: 40, text: 'A & B' },
      { id: 'b', x: 200, y: 0, width: 100, height: 40 },
    ],
    [
      { from: 'a', to: 'b' },
      { from: 'a', to: 'zz' },
    ],
  );
  expect(svg).toContain('A &amp; B');
  expect(svg.match(/<line/g)).toHaveLength(1);
  expect(svg).toContain('viewBox="0 0 300 40"');
  const m = new DiagramModuleRegistry();
  let loaded = 0;
  m.register('core', 10);
  m.register('export', 30, () => {
    loaded++;
    return Promise.resolve();
  });
  expect([m.status('export'), m.status('nope'), m.budget()]).toEqual([
    'pending',
    'missing',
    { totalKb: 40, loadedKb: 10 },
  ]);
  expect(await m.ensure('export')).toBe('ready');
  await m.ensure('export');
  expect([loaded, m.budget().loadedKb, await m.ensure('nope')]).toEqual([
    1,
    40,
    'missing',
  ]);
  const a = [
    { id: 'a', x: 1 },
    { id: 'b', x: 2 },
  ];
  const b = [
    { id: 'a', x: 9 },
    { id: 'c', x: 3 },
  ];
  const cs = diagramDiff(a, b);
  expect(cs.patches.map((p) => `${p.op}:${p.id}`)).toEqual([
    'update:a',
    'add:c',
    'remove:b',
  ]);
  expect(diagramApplyChangeSet(a, cs)).toEqual([
    { id: 'a', x: 9 },
    { id: 'c', x: 3 },
  ]);
  expect(
    diagramApplyChangeSet(diagramApplyChangeSet(a, cs), cs, true).sort((p, q) =>
      p.id.localeCompare(q.id),
    ),
  ).toEqual(a);
  let st = { items: a, past: [] as (typeof cs)[], future: [] as (typeof cs)[] };
  st = diagramReduce(st, { type: 'apply', cs });
  st = diagramReduce(st, { type: 'undo' });
  expect(st.items.map((i) => i.id).sort()).toEqual(['a', 'b']);
  st = diagramReduce(st, { type: 'redo' });
  expect(st.items.map((i) => i.id).sort()).toEqual(['a', 'c']);
  expect(
    diagramReduce({ items: [], past: [], future: [] }, { type: 'undo' }).items,
  ).toEqual([]);
  expect(JSON.parse(diagramFormValue([{ id: 'a' }], []))).toEqual({
    nodes: [{ id: 'a' }],
    edges: [],
  });
  expect(
    diagramConstraintValidity([{ id: 'a', type: 'start' }, { id: 'b' }], [], {
      noOrphans: true,
      exactlyOneStart: true,
    }),
  ).toMatchObject({ valid: false, customValidity: 'Node a is not connected' });
  expect(
    diagramConstraintValidity([{ id: 'a', type: 'start' }], [], {
      exactlyOneStart: true,
    }).valid,
  ).toBe(true);
  const at = diagramAtom(1);
  const seen: number[] = [];
  const off = at.subscribe((x) => seen.push(x));
  at.set(2);
  at.update((x) => x + 1);
  off();
  at.set(9);
  expect(seen).toEqual([1, 2, 3]);
});
test('tokens, instances, passing, payloads, overhead, prefs', () => {
  expect(DIAGRAM_CSS_PARTS).toContain('node');
  expect(diagramTokenVar('node.fill')).toBe('--war-diagram-node-fill');
  const r = new DiagramInstanceRegistry();
  const [x, y] = [r.create(), r.create()];
  expect([x.domId('canvas'), y.domId('canvas')]).toEqual([
    'wd-1-canvas',
    'wd-2-canvas',
  ]);
  expect([diagramPassingMode('x'), diagramPassingMode([])]).toEqual([
    'attribute',
    'property',
  ]);
  expect(
    diagramCheckPayload({ id: 'a', x: '1' }, { id: 'string', x: 'number' }),
  ).toEqual({ ok: false, errors: ['x must be a number'] });
  expect(diagramOverhead(100, 110)).toEqual({
    overheadPct: 10,
    withinBudget: true,
  });
  expect(diagramOverhead(100, 130).withinBudget).toBe(false);
  expect(diagramContextPrefs({ locale: 'ar' })).toEqual({
    locale: 'ar',
    dir: 'rtl',
    reducedMotion: false,
  });
  expect(
    diagramContextPrefs({}, { lang: 'fr', prefersReducedMotion: true }),
  ).toEqual({ locale: 'fr', dir: 'ltr', reducedMotion: true });
});
