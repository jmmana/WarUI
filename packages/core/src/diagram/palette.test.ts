import { expect, test } from 'vitest';
import {
  DIAGRAM_BASIC_STENCIL,
  diagramConnectorDraft,
  diagramExternalDrop,
  diagramLockAngle,
  diagramPaletteCanDrop,
  diagramPaletteDockUpdate,
  diagramPaletteDropTarget,
  diagramPaletteFilter,
  diagramPaletteHoverPreview,
  diagramPaletteInsertPoint,
  diagramPaletteLayout,
  diagramPaletteMutate,
  diagramPaletteNodeAt,
  diagramPalettePersist,
  diagramPaletteRemember,
  diagramPaletteRenderItem,
  diagramPaletteSnippet,
  diagramPaletteToggleGroup,
  diagramPaletteValidate,
  diagramPlacementKey,
  diagramQuickAdd,
  diagramShapeFromDrag,
  diagramSmoothStroke,
  diagramSplitEdge,
  diagramToolAfterUse,
  diagramToolHint,
  diagramToolInitial,
  diagramToolPickSymbol,
  diagramToolSet,
  diagramToolTemporaryPan,
} from './palette.js';

const g = DIAGRAM_BASIC_STENCIL;
const sym = g[0]!.symbols[0]!;

test('drop centres the node; insert point uses selection or viewport', () => {
  const n = diagramPaletteNodeAt(sym, { x: 100, y: 100 }, 'n1');
  expect([n.x, n.y]).toEqual([40, 70]);
  expect(
    diagramPaletteInsertPoint({ x: 0, y: 0, width: 200, height: 100 }),
  ).toEqual({ x: 100, y: 50 });
  expect(
    diagramPaletteInsertPoint(
      { x: 0, y: 0, width: 1, height: 1 },
      { x: 0, y: 0, width: 100, height: 40 },
    ).y,
  ).toBe(20);
});
test('groups, filter and layout', () => {
  expect(diagramPaletteToggleGroup(['a'], 'b', 'single')).toEqual(['b']);
  expect(diagramPaletteToggleGroup(['a'], 'b')).toEqual(['a', 'b']);
  expect(
    diagramPaletteFilter(g, 'decision')[0]!.symbols.map((s) => s.id),
  ).toEqual(['diamond']);
  expect(diagramPaletteFilter(g, 'zzz')).toEqual([]);
  expect(diagramPaletteLayout('list').columns).toBe(1);
  expect(diagramPaletteLayout('compact').showLabel).toBe(false);
  expect(diagramPaletteHoverPreview(sym).width).toBe(240);
});
test('tools: pan, sticky, symbol, hints', () => {
  let s = diagramToolSet(diagramToolInitial(), 'shape');
  s = diagramToolTemporaryPan(s, true);
  expect(s.tool).toBe('pan');
  s = diagramToolTemporaryPan(s, false);
  expect(s.tool).toBe('shape');
  expect(diagramToolPickSymbol(s, 'diamond').shapeType).toBe('diamond');
  expect(diagramToolAfterUse(s).tool).toBe('pointer');
  expect(diagramToolAfterUse(s, true).tool).toBe('shape');
  expect(diagramToolHint('connector', {}, 1).hint).toBe('Click a target node');
  expect(diagramToolHint('pan', { pan: 'Arrastra' }).hint).toBe('Arrastra');
});
test('connector draft and shape drag constraints', () => {
  const d = diagramConnectorDraft(
    [{ id: 'b', x: 100, y: 0, width: 50, height: 50 }],
    { x: 0, y: 0 },
    { x: 120, y: 20 },
    'orthogonal',
  );
  expect(d.targetId).toBe('b');
  expect(d.points).toHaveLength(3);
  expect(
    diagramShapeFromDrag({ x: 3, y: 3 }, { x: 47, y: 20 }, { grid: 10 }),
  ).toEqual({ x: 0, y: 0, width: 50, height: 20 });
  expect(
    diagramShapeFromDrag({ x: 0, y: 0 }, { x: 40, y: 10 }, { shift: true })
      .height,
  ).toBe(40);
  expect(
    diagramShapeFromDrag({ x: 50, y: 50 }, { x: 60, y: 70 }, { alt: true }),
  ).toEqual({ x: 40, y: 30, width: 20, height: 40 });
  const l = diagramLockAngle({ x: 0, y: 0 }, { x: 10, y: 3 });
  expect(Math.abs(l.y)).toBeLessThan(1e-9);
});
test('freehand stroke is smoothed', () => {
  const r = diagramSmoothStroke(
    [
      { x: 0, y: 0 },
      { x: 1, y: 10 },
      { x: 2, y: 0 },
    ],
    1,
  );
  expect(r.points[1]!.y).toBeLessThan(10);
  expect(r.d.startsWith('M')).toBe(true);
});
test('quick add strategies', () => {
  const src = { x: 0, y: 0, width: 100, height: 50 };
  const sz = { width: 100, height: 50 };
  expect(diagramQuickAdd(src, 'right', sz).x).toBe(160);
  const sib = [{ x: 160, y: 0, width: 100, height: 50 }];
  expect(
    diagramQuickAdd(src, 'right', sz, { strategy: 'push', siblings: sib })
      .pushed,
  ).toEqual([0]);
  expect(
    diagramQuickAdd(src, 'bottom', sz, {
      strategy: 'aligned',
      siblings: [{ x: 0, y: 300, width: 1, height: 1 }],
    }).y,
  ).toBe(300);
});
test('definitions, mutation, drop rules', () => {
  expect(diagramPaletteValidate(g)).toEqual([]);
  expect(
    diagramPaletteValidate([{ id: 'x', label: 'X', symbols: [sym, sym] }]),
  ).toEqual(['duplicate symbol rect']);
  expect(diagramPaletteRenderItem(sym, (s) => `<b>${s.label}</b>`)).toBe(
    '<b>Rectangle</b>',
  );
  const off = diagramPaletteMutate.setDisabled(g, 'rect', true);
  expect(off[0]!.symbols[0]!.disabled).toBe(true);
  expect(
    diagramPaletteMutate.removeSymbol(off, 'rect')[0]!.symbols,
  ).toHaveLength(3);
  expect(
    diagramPaletteCanDrop(off[0]!.symbols[0]!, { x: 0, y: 0 }).allowed,
  ).toBe(false);
  expect(
    diagramPaletteCanDrop(sym, { x: 5, y: 0 }, (_s, p) => p.x > 10).cursor,
  ).toBe('not-allowed');
  const box = { id: 'c', x: 0, y: 0, width: 100, height: 100 };
  expect(diagramPaletteDropTarget({ x: 5, y: 5 }, [box])).toEqual({
    kind: 'container',
    id: 'c',
  });
  expect(
    diagramPaletteDropTarget(
      { x: 200, y: 52 },
      [box],
      [
        {
          id: 'e',
          points: [
            { x: 150, y: 50 },
            { x: 250, y: 50 },
          ],
        },
      ],
    ),
  ).toEqual({ kind: 'edge', id: 'e', segment: 0 });
  expect(diagramPaletteDropTarget({ x: 500, y: 5 }, [box]).kind).toBe('canvas');
  expect(
    diagramSplitEdge({ id: 'e', from: 'a', to: 'b' }, 'n').map((e) => e.to),
  ).toEqual(['n', 'b']);
});
test('snippet, memory, dock, placement, external drop', () => {
  const sn = {
    ...sym,
    snippet: {
      nodes: [
        { id: 'd', x: 0, y: 0, width: 10, height: 10 },
        { id: 'y', x: 50, y: 0, width: 10, height: 10 },
      ],
      edges: [{ from: 'd', to: 'y' }],
    },
  };
  const r = diagramPaletteSnippet(sn, { x: 100, y: 100 }, 'p');
  expect(r.edges[0]).toMatchObject({ from: 'p-d', to: 'p-y' });
  expect(r.nodes[1]!.x).toBe(150);
  let m = diagramPaletteRemember(
    { favorites: [], recent: [], collapsed: [] },
    { favorite: 'rect' },
  );
  m = diagramPaletteRemember(m, { used: 'a' }, 2);
  m = diagramPaletteRemember(m, { used: 'b' }, 2);
  m = diagramPaletteRemember(m, { used: 'c' }, 2);
  expect(m.recent).toEqual(['c', 'b']);
  const store = new Map<string, string>();
  const st = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  };
  diagramPalettePersist(st, 'k', m);
  expect(diagramPalettePersist(st, 'k').favorites).toEqual(['rect']);
  store.set('k', '{bad');
  expect(diagramPalettePersist(st, 'k').recent).toEqual([]);
  let d = diagramPaletteDockUpdate(
    { mode: 'docked', x: 0, y: 0, width: 200, height: 300 },
    { type: 'float' },
  );
  d = diagramPaletteDockUpdate(d, { type: 'move', dx: -50, dy: 5000 });
  expect([d.x, d.y]).toEqual([0, 500]);
  expect(diagramPaletteDockUpdate(d, { type: 'collapse' }).mode).toBe('rail');
  let p = diagramPlacementKey({ active: false, x: 0, y: 0, placed: null }, 'p');
  p = diagramPlacementKey(diagramPlacementKey(p, 'ArrowRight'), 'Enter');
  expect(p.placed).toEqual({ x: 10, y: 0 });
  expect(
    diagramExternalDrop(
      { types: ['text/plain'], data: { 'text/plain': 'hi' } },
      { x: 1, y: 2 },
      (_t, v) => ({ label: v }),
    )?.node,
  ).toEqual({ label: 'hi' });
  expect(
    diagramExternalDrop({ types: ['x'], data: {} }, { x: 0, y: 0 }, () => null),
  ).toBeNull();
});
