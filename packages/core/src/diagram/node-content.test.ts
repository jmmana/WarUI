import { expect, test } from 'vitest';
import {
  DiagramIconRegistry,
  diagramAutoSize,
  diagramChangeShape,
  diagramContentRegion,
  diagramHitTestNode,
  diagramIconLayout,
  diagramImageFitRect,
  diagramImageView,
  diagramLabelRotation,
  diagramLockAspectRatio,
  diagramNodePointToModel,
  diagramModelPointToNode,
  diagramParseNodeContent,
  diagramRenderTemplate,
  diagramSanitizeHtml,
  diagramSerializeNodeContent,
  diagramShapeCatalog,
} from './node-content.js';

test('content region shrinks by padding and by the shape text region', () => {
  const rect = diagramContentRegion({ width: 100, height: 60 }, 10);
  expect(rect).toEqual({ x: 10, y: 10, width: 80, height: 40 });
  const diamond = diagramContentRegion({ width: 100, height: 60, shape: 'diamond' });
  expect(diamond.width).toBeLessThan(100);
  expect(diagramContentRegion({ width: 20, height: 20 }, 50).width).toBe(0);
});
test('icons come from the local registry only', () => {
  const reg = new DiagramIconRegistry();
  reg.register('db', '<svg></svg>');
  expect(() => reg.register('bad', '<svg onload="x()"></svg>')).toThrow();
  const l = diagramIconLayout({ width: 100, height: 60 }, { name: 'db', size: 20 }, reg);
  expect(l.rect).toEqual({ x: 40, y: 20, width: 20, height: 20 });
  expect(diagramIconLayout({ width: 10, height: 10 }, { name: 'x' }, reg).svg).toBeNull();
});
test('image fit modes and fallback', () => {
  const box = { width: 100, height: 100 };
  const nat = { width: 200, height: 100 };
  expect(diagramImageFitRect(box, nat, 'contain')).toEqual({ x: 0, y: 25, width: 100, height: 50 });
  expect(diagramImageFitRect(box, nat, 'cover')).toEqual({ x: -50, y: 0, width: 200, height: 100 });
  expect(diagramImageFitRect(box, nat, 'fill')).toEqual({ x: 0, y: 0, width: 100, height: 100 });
  expect(diagramImageFitRect(box, nat, 'none').x).toBe(-50);
  expect(diagramImageView('error', { fallback: 'JC', alt: 'Juan' })).toMatchObject({ kind: 'fallback', text: 'JC', label: 'Juan' });
  expect(diagramImageView('loading', {}).kind).toBe('placeholder');
});
test('html templates are escaped and sanitized', () => {
  expect(diagramSanitizeHtml('<div class="a" style="x" onclick="y()">hi<script>z()</script></div>')).toBe('<div class="a">hi</div>');
  expect(diagramSanitizeHtml('<a href="javascript:x()">l</a>')).toBe('<a>l</a>');
  expect(diagramRenderTemplate('<b>{{deal.name}}</b>', { deal: { name: '<i>x</i>' } })).toBe('<b>&lt;i&gt;x&lt;/i&gt;</b>');
});
test('aspect lock and auto size', () => {
  expect(diagramLockAspectRatio({ width: 100, height: 10 }, 2)).toEqual({ width: 100, height: 50 });
  expect(diagramLockAspectRatio({ width: 10, height: 40 }, 2, 'height')).toEqual({ width: 80, height: 40 });
  expect(diagramAutoSize({ minWidth: 80, maxWidth: 120 }, { width: 200, height: 20 }, 4)).toEqual({ width: 120, height: 28 });
});
test('rotation and flip follow hit testing', () => {
  const node = { x: 0, y: 0, width: 100, height: 20 };
  const t = { rotation: 90 };
  const p = diagramNodePointToModel(node, { x: 100, y: 10 }, t);
  expect(p.x).toBeCloseTo(50);
  expect(p.y).toBeCloseTo(60);
  expect(diagramHitTestNode(node, { x: 50, y: 55 }, t)).toBe(true);
  expect(diagramHitTestNode(node, { x: 90, y: 10 }, t)).toBe(false);
  const back = diagramModelPointToNode(node, diagramNodePointToModel(node, { x: 10, y: 5 }, { flipX: true, rotation: 30 }), { flipX: true, rotation: 30 });
  expect(back.x).toBeCloseTo(10);
  expect(back.y).toBeCloseTo(5);
  expect(diagramLabelRotation(45, true)).toBe(0);
  expect(diagramLabelRotation(45, false)).toBe(45);
});
test('changing shape keeps user style, size and data', () => {
  const node = { id: 'a', type: 't', x: 1, y: 2, width: 90, height: 40, shape: 'rectangle', style: { fill: 'x' }, data: { k: 1 } };
  const next = diagramChangeShape(node as never, 'diamond') as unknown as typeof node;
  expect(next).toMatchObject({ shape: 'diamond', width: 90, data: { k: 1 }, style: { fill: 'x' } });
});
test('catalog search and serialization round trip', () => {
  expect(diagramShapeCatalog().length).toBeGreaterThan(3);
  expect(diagramShapeCatalog('diamond').map((e) => e.name)).toContain('diamond');
  expect(diagramShapeCatalog('zzzz-none')).toEqual([]);
  const c = { shape: 'ellipse', classes: ['a'], flipX: true, image: { src: '/a.png', fit: 'cover' as const } };
  expect(diagramParseNodeContent(diagramSerializeNodeContent(c))).toEqual(c);
});
