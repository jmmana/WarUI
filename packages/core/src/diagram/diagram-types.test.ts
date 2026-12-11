import { expect, test } from 'vitest';
import {
  DIAGRAM_BUILTIN_TYPES,
  DiagramTypeRegistry,
  diagramConvertType,
  diagramLoadTyped,
  diagramNotationMarker,
  diagramSerializeTyped,
  diagramTemplateGallery,
  diagramTypeAnnounce,
  diagramTypeDefaultLayout,
  diagramTypeLocalize,
  diagramTypeNavigate,
  diagramTypeSummary,
  type DiagramTypeModel,
} from './diagram-types.js';

const n = (id: string, shape: string, extra = {}) => ({
  id,
  shape,
  text: id.toUpperCase(),
  ...extra,
});
test('palette per type, categories, layouts', () => {
  const r = new DiagramTypeRegistry();
  expect(r.palette('flowchart')[0]!.shapes).toHaveLength(7);
  expect(r.palette('bpmn').map((c) => c.category)).toEqual([
    'Events',
    'Activities',
    'Gateways',
    'Containers',
  ]);
  expect(r.palette('nope')).toEqual([]);
  expect(Object.keys(DIAGRAM_BUILTIN_TYPES)).toHaveLength(11);
  expect(diagramTypeDefaultLayout(r, 'mindmap')).toBe('radial');
  expect(diagramTypeDefaultLayout(r, 'zzz')).toBe('layered');
});
test('rules and validation', () => {
  const r = new DiagramTypeRegistry();
  expect(r.canConnect('state', 'final', 'state')).toBe(false);
  expect(r.canConnect('state', 'initial', 'state')).toBe(true);
  expect(r.canConnect('flowchart', 'process', 'anything')).toBe(true);
  const bad: DiagramTypeModel = {
    type: 'state',
    nodes: [n('f', 'final'), n('s', 'state')],
    edges: [{ id: 'e', from: 'f', to: 's' }],
  };
  expect(r.validate(bad).map((i) => i.rule)).toEqual(['connection']);
  const org: DiagramTypeModel = {
    type: 'orgchart',
    nodes: [n('a', 'person'), n('b', 'person'), n('c', 'person')],
    edges: [
      { id: '1', from: 'a', to: 'c' },
      { id: '2', from: 'b', to: 'c' },
    ],
  };
  expect(r.validate(org)[0]).toMatchObject({ rule: 'max-in', id: 'c' });
  const bp: DiagramTypeModel = {
    type: 'bpmn',
    nodes: [
      n('a', 'task', { parentId: 'p1' }),
      n('b', 'task', { parentId: 'p2' }),
    ],
    edges: [
      { id: 'f', from: 'a', to: 'b' },
      { id: 'm', from: 'a', to: 'b', kind: 'message' },
    ],
  };
  expect(r.validate(bp).map((i) => i.id)).toEqual(['f']);
  expect(
    r.validate({ type: 'flowchart', nodes: [n('a', 'process')], edges: [] })[0]!
      .rule,
  ).toBe('start-end');
  expect(
    r.validate({ type: 'activity', nodes: [n('f', 'fork')], edges: [] })[0]!
      .rule,
  ).toBe('fork-join');
  expect(r.validate({ type: 'x', nodes: [], edges: [] })[0]!.rule).toBe(
    'unknown-type',
  );
});
test('extend, gallery, convert', () => {
  const r = new DiagramTypeRegistry();
  const t = r.extend('flowchart', {
    id: 'ops',
    label: 'Ops flow',
    shapes: [{ id: 'alarm', label: 'Alarm', category: 'Ops' }],
    connections: { alarm: ['process'] },
  })!;
  expect(
    t.shapes.some((s) => s.id === 'alarm') &&
      t.shapes.some((s) => s.id === 'process'),
  ).toBe(true);
  expect(r.canConnect('ops', 'alarm', 'decision')).toBe(false);
  expect(r.extend('missing', { id: 'q' })).toBeNull();
  const g = diagramTemplateGallery(
    [
      {
        id: 't',
        type: 'flowchart',
        title: 'Approval',
        description: 'Simple',
        starter: { nodes: [n('a', 'process')], edges: [] },
      },
    ],
    'appr',
  );
  expect(g).toEqual([
    {
      id: 't',
      type: 'flowchart',
      title: 'Approval',
      description: 'Simple',
      nodeCount: 1,
    },
  ]);
  const c = diagramConvertType(
    {
      type: 'flowchart',
      nodes: [n('s', 'terminator'), n('p', 'process'), n('e', 'terminator')],
      edges: [
        { id: '1', from: 's', to: 'p' },
        { id: '2', from: 'p', to: 'e' },
      ],
    },
    'bpmn',
  );
  expect(c.ok && c.model.nodes.map((x) => x.shape)).toEqual([
    'startEvent',
    'task',
    'endEvent',
  ]);
  expect(
    diagramConvertType({ type: 'er', nodes: [], edges: [] }, 'bpmn').ok,
  ).toBe(false);
});
test('typed json, navigation, summary, locale, notation', () => {
  const r = new DiagramTypeRegistry();
  const m: DiagramTypeModel = {
    type: 'orgchart',
    nodes: [n('a', 'person'), n('b', 'person')],
    edges: [{ id: 'e', from: 'a', to: 'b' }],
  };
  const json = diagramSerializeTyped(m, r);
  expect(diagramLoadTyped(json, r)).toMatchObject({ ok: true, upgraded: 0 });
  const old = JSON.stringify({
    type: 'orgchart',
    schema: 0,
    nodes: [],
    edges: [],
  });
  expect(
    diagramLoadTyped(old, r, {
      orgchart: { 0: (d) => ({ ...d, nodes: [{ id: 'up' }] }) },
    }),
  ).toMatchObject({ ok: true, upgraded: 1 });
  expect(diagramLoadTyped('{"type":"zzz","schema":1}', r).ok).toBe(false);
  expect(diagramTypeNavigate(m, 'a', 'next')).toBe('b');
  expect(diagramTypeNavigate(m, 'b', 'parent')).toBe('a');
  expect(diagramTypeAnnounce(m, 'a')).toBe('A, person, 1 direct reports');
  expect(diagramTypeAnnounce(m, 'zz')).toBe('');
  expect(diagramTypeSummary(m)).toBe('A\n  B');
  expect(
    diagramTypeSummary(
      {
        type: 'flowchart',
        nodes: [n('s', 'terminator'), n('p', 'process')],
        edges: [{ id: '1', from: 's', to: 'p' }],
      },
      'markdown',
    ),
  ).toBe('## flowchart\n\n1. S\n2. P');
  expect(
    diagramTypeSummary({ type: 'er', nodes: [n('c', 'entity')], edges: [] }),
  ).toBe('Entity C');
  expect(diagramTypeLocalize('x', 'ar', { en: { x: 'Hello' } })).toEqual({
    text: 'Hello',
    dir: 'rtl',
  });
  expect(diagramTypeLocalize('y', 'en', {})).toEqual({ text: 'y', dir: 'ltr' });
  expect(diagramNotationMarker('crows-foot', 'many')).toBe('}|');
  expect(diagramNotationMarker('zz', 'one')).toBe('');
});
