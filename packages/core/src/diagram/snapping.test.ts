import { expect, test } from 'vitest';
import {
  DiagramSnapIndex,
  diagramAlign,
  diagramAlignmentAnnounce,
  diagramAlignmentInfo,
  diagramDistribute,
  diagramEqualGapSnap,
  diagramGridLines,
  diagramGuides,
  diagramMatchSize,
  diagramNeighborGaps,
  diagramNudge,
  diagramObjectSnap,
  diagramRulerTicks,
  diagramSetGap,
  diagramSnapEdgePoints,
  diagramSnapEnabled,
  diagramSnapResize,
  diagramSnapResolve,
  diagramSnapRotation,
  diagramSnapToGrid,
  diagramSnapToGuides,
} from './snapping.js';

const r = (id: string, x: number, y: number, width = 50, height = 50) => ({
  id,
  x,
  y,
  width,
  height,
});
test('grid levels adapt to zoom', () => {
  const g = diagramGridLines(
    { x: 0, y: 0, width: 100, height: 100 },
    { spacing: 20, major: 5 },
  );
  expect(g.vertical.map((l) => l.at)).toEqual([0, 20, 40, 60, 80, 100]);
  expect(g.vertical[0]!.major).toBe(true);
  expect(
    diagramGridLines(
      { x: 0, y: 0, width: 1000, height: 10 },
      { spacing: 20, major: 5, zoom: 0.1 },
    ).step,
  ).toBe(100);
  expect(g.dots).toHaveLength(36);
});
test('grid snapping, resize, modifier', () => {
  expect(diagramSnapToGrid(r('a', 13, 27), 10)).toMatchObject({ x: 10, y: 30 });
  expect(diagramSnapToGrid(r('a', 13, 27), 10, 'center')).toMatchObject({
    x: 15,
    y: 25,
  });
  const s = diagramSnapResize(
    r('a', 0, 0, 100, 100),
    r('a', 0, 0, 113, 100),
    10,
    { right: true },
  );
  expect(s.width).toBe(110);
  const l = diagramSnapResize(
    r('a', 50, 0, 50, 50),
    r('a', 33, 0, 67, 50),
    10,
    { left: true },
  );
  expect([l.x, l.width]).toEqual([30, 70]);
  expect(diagramSnapEnabled(true, true)).toBe(false);
});
test('object snap, gaps, equal gap', () => {
  const o = diagramObjectSnap(r('d', 103, 200), [r('a', 100, 0)]);
  expect(o.snapped.x).toBe(100);
  expect(o.guides[0]).toMatchObject({ axis: 'x', at: 100, with: ['a'] });
  expect(diagramObjectSnap(r('d', 500, 500), [r('a', 0, 0)]).guides).toEqual(
    [],
  );
  const g = diagramNeighborGaps(r('n', 100, 0), [
    r('l', 0, 0),
    r('t', 100, -80, 50, 30),
  ]);
  expect(g.left).toEqual({ id: 'l', gap: 50 });
  expect(g.top!.gap).toBe(50);
  expect(
    diagramEqualGapSnap(r('d', 143, 0), [r('a', 0, 0), r('b', 70, 0)])!.snapped
      .x,
  ).toBe(140);
});
test('rulers and guides', () => {
  const t = diagramRulerTicks(0, 400, 1, [10, 60]);
  expect(t.step).toBe(50);
  expect(t.highlight).toEqual([10, 60]);
  let g = diagramGuides.add([], 'x', 100);
  g = diagramGuides.lock(g, 'g1');
  expect(diagramGuides.move(g, 'g1', 5)[0]!.at).toBe(100);
  expect(diagramGuides.remove(g, 'g1')).toHaveLength(1);
  expect(diagramGuides.parse(diagramGuides.serialize(g))).toEqual(g);
  expect(diagramGuides.parse('{')).toEqual([]);
  expect(diagramSnapToGuides(r('n', 97, 0), g).x).toBe(100);
});
test('align, distribute, gap, size, nudge', () => {
  const ns = [
    r('a', 0, 0, 10, 10),
    r('b', 50, 20, 20, 20),
    r('c', 200, 5, 10, 10),
  ];
  expect(diagramAlign(ns, 'left').map((n) => n.x)).toEqual([0, 0, 0]);
  expect(diagramAlign(ns, 'right').map((n) => n.x)).toEqual([200, 190, 200]);
  expect(
    diagramAlign(ns, 'left', 'key', { keyId: 'b' }).map((n) => n.x),
  ).toEqual([50, 50, 50]);
  expect(
    diagramAlign(ns, 'top', 'page', { page: r('p', 0, 7) }).map((n) => n.y),
  ).toEqual([7, 7, 7]);
  expect(diagramAlign(ns, 'middle')[1]!.y).toBe(10);
  expect(diagramDistribute(ns, 'x').map((n) => n.x)).toEqual([0, 95, 200]);
  expect(diagramDistribute(ns, 'x', 'center').map((n) => n.x)).toEqual([
    0, 95, 200,
  ]);
  expect(diagramSetGap(ns, 'x', 5).map((n) => n.x)).toEqual([0, 15, 40]);
  const m = diagramMatchSize(
    [{ ...r('a', 0, 0, 10, 10), maxWidth: 30 }, r('b', 0, 0, 100, 40)],
    'both',
  );
  expect(m.map((n) => [n.width, n.height])).toEqual([
    [30, 40],
    [100, 40],
  ]);
  expect(diagramMatchSize(ns, 'width', 'smallest')[1]!.width).toBe(10);
  expect(diagramNudge('ArrowRight', { snap: true, grid: 10 })).toEqual({
    dx: 10,
    dy: 0,
  });
  expect(diagramNudge('ArrowDown', { fine: true })).toEqual({ dx: 0, dy: 1 });
  expect(
    diagramNudge('ArrowLeft', { coarse: true, grid: 10, major: 5 }),
  ).toEqual({ dx: -50, dy: 0 });
});
test('edges, rotation, config, index, announce', () => {
  const pts = diagramSnapEdgePoints(
    [
      { x: 3, y: 3 },
      { x: 13, y: 27 },
      { x: 99, y: 99 },
    ],
    10,
  );
  expect(pts[1]).toEqual({ x: 10, y: 30 });
  expect(pts[0]).toEqual({ x: 3, y: 3 });
  expect(diagramSnapRotation(47).angle).toBe(45);
  expect(diagramSnapRotation(47, { neighbors: [49] }).angle).toBe(49);
  const cfg = {
    enabled: true,
    sources: { custom: true },
    threshold: 8,
    unit: 'screen' as const,
    priority: ['custom'],
  };
  const prov = {
    custom: () => [{ axis: 'x' as const, at: 100, source: 'lane' }],
  };
  expect(diagramSnapResolve(r('n', 95, 0), cfg, prov, 1).x).toBe(100);
  expect(diagramSnapResolve(r('n', 95, 0), cfg, prov, 4).x).toBe(95);
  expect(
    diagramSnapResolve(
      r('n', 95, 0),
      { ...cfg, sources: { custom: false } },
      prov,
    ).hits,
  ).toEqual([]);
  expect(
    diagramSnapResolve(r('n', 95, 0), { ...cfg, enabled: false }, prov).x,
  ).toBe(95);
  const idx = new DiagramSnapIndex([r('a', 0, 0), r('far', 5000, 5000)]);
  expect(idx.near(r('q', 10, 10)).map((n) => n.id)).toEqual(['a']);
  expect(diagramAlignmentAnnounce('snap', 'grid')).toBe('Snapped to grid');
  expect(
    diagramAlignmentAnnounce('align', 'left', {
      align: (d) => `Alineado ${d}`,
    }),
  ).toBe('Alineado left');
  expect(diagramAlignmentInfo(r('n', 0, 0), [r('a', 0, 40)])).toContain(
    'left aligned with a',
  );
});
