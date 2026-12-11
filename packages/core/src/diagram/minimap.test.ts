import { expect, test } from 'vitest';
import {
  DiagramBookmarks,
  DiagramDrill,
  DiagramViewportStore,
  diagramBreadcrumb,
  diagramEase,
  diagramEdgeIndicators,
  diagramFitTo,
  diagramMinimapKey,
  diagramMinimapMap,
  diagramMinimapMarkers,
  diagramMinimapMirror,
  diagramMinimapPan,
  diagramMinimapPlacement,
  diagramMinimapRectZoom,
  diagramMinimapSnapshotKey,
  diagramMinimapStyle,
  diagramMinimapViewportRect,
  diagramMinimapZoom,
  diagramNavigationAnimation,
  diagramNavigationText,
  diagramNeighbor,
  diagramReveal,
  diagramSearchAdvanced,
  diagramSearchNested,
  diagramThrottle,
  diagramVisibleWorld,
  type DiagramViewport,
} from './minimap.js';

const v: DiagramViewport = { x: 0, y: 0, zoom: 1, width: 400, height: 300 };
const content = { x: 0, y: 0, width: 2000, height: 1000 };
test('mapping, rect, pan, zoom, keys', () => {
  const m = diagramMinimapMap(content, { width: 200, height: 100 }, 0);
  expect(m.scale).toBe(0.1);
  expect(m.toWorld(m.toMini({ x: 500, y: 300 }))).toEqual({ x: 500, y: 300 });
  expect(
    diagramMinimapPlacement(
      { width: 800, height: 600 },
      { width: 200, height: 100 },
      'top-left',
    ),
  ).toMatchObject({ x: 8, y: 8 });
  expect(
    diagramMinimapPlacement(
      { width: 800, height: 600 },
      { width: 200, height: 100 },
      'bottom-right',
      true,
    ),
  ).toMatchObject({ width: 32, x: 760 });
  expect(diagramVisibleWorld({ ...v, x: -100, zoom: 2 })).toEqual({
    x: 50,
    y: 0,
    width: 200,
    height: 150,
  });
  expect(diagramMinimapViewportRect(m, v)).toEqual({
    x: 0,
    y: 0,
    width: 40,
    height: 30,
  });
  const p = diagramMinimapPan(m, v, { x: 100, y: 50 });
  expect(diagramVisibleWorld(p).x + 200).toBe(1000);
  const z = diagramMinimapZoom(v, 2);
  expect(z.zoom).toBe(2);
  expect(diagramVisibleWorld(z).x + diagramVisibleWorld(z).width / 2).toBe(200);
  expect(diagramMinimapZoom(v, 1000).zoom).toBe(8);
  expect(
    diagramMinimapRectZoom(
      v,
      { x: 0, y: 0, width: 40, height: 30 },
      { x: 0, y: 0, width: 20, height: 15 },
    ).zoom,
  ).toBe(2);
  expect(diagramMinimapKey(v, 'ArrowRight').x).toBe(-50);
  expect(diagramMinimapKey(v, '+').zoom).toBeCloseTo(1.2);
  expect(diagramMinimapKey(v, 'q')).toBe(v);
});
test('style, throttle, snapshot', () => {
  const nd = {
    x: 0,
    y: 0,
    width: 1,
    height: 1,
    shape: 'ellipse',
    data: { status: 'down' },
  };
  expect(diagramMinimapStyle(nd, 'full').shape).toBe('ellipse');
  expect(diagramMinimapStyle(nd, 'simple').kind).toBe('box');
  expect(
    diagramMinimapStyle(nd, 'field', 'status', { down: 'danger' }).token,
  ).toBe('danger');
  let t = 0;
  const calls: number[] = [];
  const f = diagramThrottle(
    (n: number) => calls.push(n),
    100,
    () => t,
  );
  f(1);
  t = 50;
  f(2);
  t = 120;
  f(3);
  expect(calls).toEqual([1, 3]);
  expect(diagramMinimapSnapshotKey([nd])).not.toBe(
    diagramMinimapSnapshotKey([{ ...nd, x: 5 }]),
  );
});
test('drill, breadcrumb, hash', () => {
  const d = new DiagramDrill();
  d.into('a', 'A');
  d.into('b', 'B');
  expect(d.toHash()).toBe('#/a/b');
  expect(DiagramDrill.fromHash('#/a/b')).toEqual(['a', 'b']);
  d.up();
  expect(d.path.map((p) => p.id)).toEqual(['a']);
  expect(d.goBack()).toBe(true);
  expect(d.path.map((p) => p.id)).toEqual(['a', 'b']);
  expect(d.goForward()).toBe(true);
  expect(d.goForward()).toBe(false);
  const path = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id, label: id }));
  const bc = diagramBreadcrumb(path, 4);
  expect(bc.visible.map((p) => p.id)).toEqual(['a', 'e', 'f']);
  expect(bc.overflow.map((p) => p.id)).toEqual(['b', 'c', 'd']);
  expect(diagramBreadcrumb(path.slice(0, 2)).overflow).toEqual([]);
});
test('search', () => {
  const items = [
    { id: 'a', text: 'Server 1', data: { env: 'prod' } },
    { id: 'b', text: 'Server 2', data: { env: 'dev' } },
    { id: 'c', text: 'Router' },
  ];
  expect(
    diagramSearchAdvanced(items, { field: { name: 'env', value: 'prod' } }).ids,
  ).toEqual(['a']);
  expect(diagramSearchAdvanced(items, { regex: '^server \\d$' }).ids).toEqual([
    'a',
    'b',
  ]);
  expect(diagramSearchAdvanced(items, { regex: '(' }).error).toBe(
    'invalid-regex',
  );
  expect(
    diagramSearchAdvanced(items, { predicate: (i) => i.id === 'c' }).ids,
  ).toEqual(['c']);
  expect(
    diagramSearchNested(
      {
        root: items,
        'root/sub': [{ id: 'z', text: 'Server 9', path: ['root', 'sub'] }],
      },
      'server 9',
    ),
  ).toEqual([{ id: 'z', level: 'root/sub', path: ['root', 'sub'] }]);
});
test('reveal, fit, animation, markers, indicators, neighbours', () => {
  const r = diagramReveal(v, { x: 1000, y: 500, width: 100, height: 100 });
  expect(diagramVisibleWorld(r).x + 200).toBe(1050);
  const f = diagramFitTo(
    v,
    [
      { x: 0, y: 0, width: 800, height: 600 },
      { x: 800, y: 0, width: 200, height: 100 },
    ],
    0,
  );
  expect(f.zoom).toBe(0.4);
  expect(diagramFitTo(v, [])).toBe(v);
  expect(diagramNavigationAnimation({ reducedMotion: true }).animated).toBe(
    false,
  );
  expect(diagramNavigationAnimation()).toMatchObject({
    duration: 300,
    easing: 'ease-out',
  });
  expect(diagramEase(0.5, 'linear')).toBe(0.5);
  expect(diagramEase(2)).toBe(1);
  expect(diagramEase(0.5, 'ease-in-out')).toBe(0.5);
  const m = diagramMinimapMap(content, { width: 200, height: 100 }, 0);
  expect(
    diagramMinimapMarkers(
      m,
      [{ id: 'a', x: 0, y: 0, width: 100, height: 100 }],
      ['a'],
      ['a'],
    ).map((x) => x.kind),
  ).toEqual(['selected', 'match']);
  const ind = diagramEdgeIndicators(v, [
    { id: 'far', x: 2000, y: 100, width: 10, height: 10 },
    { id: 'near', x: 10, y: 10, width: 10, height: 10 },
  ]);
  expect(ind).toEqual([{ id: 'far', side: 'right', distance: 1806 }]);
  const edges = [
    { from: 'a', to: 'b' },
    { from: 'a', to: 'c' },
  ];
  expect(diagramNeighbor(edges, 'a', 'downstream', 1)).toBe('c');
  expect(diagramNeighbor(edges, 'b', 'upstream')).toBe('a');
  expect(diagramNeighbor(edges, 'z', 'upstream')).toBeNull();
});
test('bookmarks, store, mirror, locale', () => {
  const b = new DiagramBookmarks();
  b.save('home', v, ['a']);
  expect(b.get('home')!.path).toEqual(['a']);
  expect(b.remove('home')).toBe(true);
  const s1 = new DiagramViewportStore(v),
    s2 = new DiagramViewportStore(v);
  const unlink = DiagramViewportStore.link(s1, s2);
  s1.set({ zoom: 2, x: -10 });
  expect(s2.get()).toMatchObject({ zoom: 2, x: -10 });
  unlink();
  s1.set({ zoom: 3 });
  expect(s2.get().zoom).toBe(2);
  const seen: number[] = [];
  const off = diagramMinimapMirror(s1, (vp) => seen.push(vp.zoom));
  s1.set({ zoom: 4 });
  off();
  s1.set({ zoom: 5 });
  expect(seen).toEqual([3, 4]);
  const t = diagramNavigationText('find', 'ar', { ar: { find: 'بحث' } });
  expect(t).toMatchObject({ text: 'بحث', dir: 'rtl' });
  expect(t.mirrorCorner('bottom-right')).toBe('bottom-left');
  expect(diagramNavigationText('find', 'en').mirrorCorner('bottom-right')).toBe(
    'bottom-right',
  );
});
