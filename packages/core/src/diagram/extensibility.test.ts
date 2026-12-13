import { expect, test } from 'vitest';
import {
  DIAGRAM_GALLERY,
  DiagramEventConsole,
  DiagramPluginHost,
  DiagramRegistry,
  diagramActivateTool,
  diagramApplyControl,
  diagramCodemod,
  diagramDecodeState,
  diagramDevWarnings,
  diagramEncodeState,
  diagramFromDot,
  diagramFromEdgeList,
  diagramJsonSync,
  diagramReferenceFor,
  diagramRunRegisteredLayout,
  diagramScaffold,
  diagramScaleReport,
  diagramShapeHit,
  diagramShortcutOverlay,
  diagramSourceTabs,
  diagramTokenExplorer,
  diagramTypedData,
  diagramVersionInfo,
  type DiagramPlugin,
} from './extensibility.js';

test('controls, source, reference, console, json, url', () => {
  const n = {
    name: 'zoom',
    type: 'number' as const,
    default: 1,
    min: 0.5,
    max: 4,
  };
  expect(diagramApplyControl({}, n, 10)).toEqual({ zoom: 4 });
  expect(
    diagramApplyControl(
      {},
      { name: 'snap', type: 'checkbox', default: false },
      1,
    ),
  ).toEqual({ snap: true });
  expect(
    diagramApplyControl(
      {},
      { name: 'mode', type: 'select', default: 'a', options: ['a', 'b'] },
      'zzz',
    ),
  ).toEqual({ mode: 'a' });
  expect(diagramSourceTabs('a\nzoom: 2\nb', { zoom: 2 }).highlight).toEqual([
    2,
  ]);
  const refs = [
    {
      name: 'zoom',
      kind: 'option' as const,
      type: 'number',
      since: '1.0',
      description: 'd',
    },
    {
      name: 'nodeSelect',
      kind: 'event' as const,
      type: 'fn',
      since: '1.0',
      description: 'd',
    },
  ];
  expect(
    diagramReferenceFor('options.zoom = 2', refs).map((r) => r.name),
  ).toEqual(['zoom']);
  const c = new DiagramEventConsole();
  c.log('nodeSelect', { id: 'a' });
  c.log('zoom');
  expect(c.lines).toEqual(['1. nodeSelect {"id":"a"}', '2. zoom']);
  expect(
    diagramTypedData({ id: 'string', cpu: 'number' }, { id: 'a', cpu: '9' }),
  ).toEqual(["Property 'cpu' should be number"]);
  expect(diagramJsonSync('{"nodes":[],"edges":[]}').ok).toBe(true);
  expect(diagramJsonSync('{"nodes":1}')).toEqual({
    ok: false,
    error: 'nodes and edges must be arrays',
  });
  expect(diagramJsonSync('{')).toMatchObject({ ok: false });
  const s = { code: 'const a = 1 & 2', model: { nodes: [] } };
  expect(diagramDecodeState(diagramEncodeState(s))).toEqual(s);
  expect(diagramDecodeState('%7B')).toBeNull();
  expect(DIAGRAM_GALLERY).toHaveLength(5);
  expect(diagramScaffold('vue', 'flowchart').files).toContain('src/main.vue');
});
test('registries, shapes, tools, layouts, plugins', async () => {
  const r = new DiagramRegistry<number>('shape');
  const off = r.register('a', 1);
  expect(() => r.register('a', 2)).toThrow('already registered');
  r.register('a', 3, { override: true });
  expect(r.get('a')).toBe(3);
  off();
  expect(r.names).toEqual([]);
  const tri = {
    geometry: (w: number, h: number) => [
      { x: 0, y: h },
      { x: w / 2, y: 0 },
      { x: w, y: h },
    ],
    anchors: () => ({}),
  };
  expect([
    diagramShapeHit(tri, 100, 100, { x: 50, y: 60 }),
    diagramShapeHit(tri, 100, 100, { x: 5, y: 10 }),
  ]).toEqual([true, false]);
  const stamp = { name: 'stamp', def: { cursor: 'copy', exclusive: true } },
    pan = { name: 'pan', def: { cursor: 'grab', exclusive: false } };
  expect(diagramActivateTool(pan, stamp).deactivated).toBe('pan');
  expect(diagramActivateTool(null, pan).deactivated).toBeNull();
  const radial = {
    run: (nodes: { id: string }[]) =>
      Promise.resolve(
        Object.fromEntries(nodes.map((n, i) => [n.id, { x: i * 10, y: 0 }])),
      ),
  };
  expect(
    await diagramRunRegisteredLayout(radial, [
      { id: 'a', pinned: true, x: 99, y: 9 },
      { id: 'b' },
    ]),
  ).toEqual({ a: { x: 99, y: 9 }, b: { x: 10, y: 0 } });
  const log: string[] = [];
  const known: Record<string, DiagramPlugin> = {
    base: {
      name: 'base',
      provides: { shapes: ['box'] },
      install: () => {
        log.push('+base');
        return () => log.push('-base');
      },
    },
    ext: { name: 'ext', requires: ['base'], provides: { tools: ['stamp'] } },
    clash: { name: 'clash', provides: { shapes: ['box'] } },
    orphan: { name: 'orphan', requires: ['missing'] },
  };
  const h = new DiagramPluginHost(known);
  expect(h.enable('ext')).toEqual({ ok: true });
  expect(h.order).toEqual(['base', 'ext']);
  expect(h.enable('clash')).toEqual({
    ok: false,
    reason: 'conflict on shapes:box with base',
  });
  expect(h.enable('orphan')).toEqual({ ok: false, reason: 'needs missing' });
  expect(h.enable('zzz')).toEqual({ ok: false, reason: 'unknown plugin' });
  expect(h.disable('base')).toBe(false);
  expect(h.disable('ext') && h.disable('base')).toBe(true);
  expect(log).toEqual(['+base', '-base']);
  expect(h.active).toEqual([]);
});
test('tokens, migration, converters, warnings, overlay, scale, versions', () => {
  const t = diagramTokenExplorer({ 'node.fill': 'x' }, { 'node.fill': 'y' });
  expect(t.entries[0]).toEqual({
    name: '--war-diagram-node-fill',
    value: 'y',
    edited: true,
  });
  expect(t.css).toBe(':root { --war-diagram-node-fill: y; }');
  expect(diagramCodemod('x.onNodeClick = f; g.setNodes(a)')).toEqual({
    code: 'x.onNodeSelect = f; g.updateData(a)',
    applied: ['onNodeClick', 'setNodes('],
  });
  expect(
    diagramFromDot('digraph {\n a -> b;\n "b" -> c;\n lonely;\n}'),
  ).toEqual({
    nodes: [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'lonely' }],
    edges: [
      { from: 'a', to: 'b' },
      { from: 'b', to: 'c' },
    ],
  });
  expect(
    diagramFromEdgeList({
      nodes: [{ id: 'a' }],
      links: [{ source: 'a', target: 'b' }],
    }).edges,
  ).toEqual([{ from: 'a', to: 'b' }]);
  expect(
    diagramDevWarnings({ zoom: 99, bogus: 1 }, ['zoom']).map((w) => w.code),
  ).toEqual(['WD001', 'WD002']);
  expect(diagramShortcutOverlay([{ key: 'Del', label: 'Delete' }])).toEqual([
    'Del: Delete',
  ]);
  expect(
    diagramScaleReport(6000, { renderMs: 1, layoutMs: 2, visible: 3, fps: 60 })
      .advice,
  ).toHaveLength(3);
  expect(
    diagramScaleReport(10, { renderMs: 1, layoutMs: 2, visible: 3, fps: 60 })
      .advice,
  ).toEqual([]);
  expect(diagramVersionInfo('1.2.0', '1.10.0')).toEqual({
    badge: 'since 1.2.0',
    availableIn: true,
    changelog: '#v120',
  });
  expect(diagramVersionInfo('2.0.0', '1.9.9').availableIn).toBe(false);
});
