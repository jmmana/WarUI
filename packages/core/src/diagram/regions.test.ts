import { expect, test } from 'vitest';
import {
  diagramEdgeLabels,
  diagramKeyConnectInitial,
  diagramKeyConnectStep,
  diagramLayersForOutput,
  diagramLevelOfDetail,
  diagramNodeLabelPosition,
  diagramRegionCanDrop,
  diagramRegionCanEdit,
  diagramRegionCheckMove,
  diagramRegionContains,
  diagramRegions,
  diagramUpdateLabel,
} from './regions.js';

const b = (x: number, y: number, w = 10, h = 10) => ({
  x,
  y,
  width: w,
  height: h,
});
test('regions', () => {
  const ro = { id: 'ro', rect: b(0, 0, 100, 100), flags: { readOnly: true } };
  const tri = {
    id: 't',
    polygon: [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 0, y: 100 },
    ],
    flags: { keepOut: true },
  };
  expect(diagramRegionContains(tri, { x: 10, y: 10 })).toBe(true);
  expect(diagramRegionContains(tri, { x: 90, y: 90 })).toBe(false);
  expect(diagramRegionCanEdit([ro], b(10, 10))).toBe(false);
  expect(diagramRegionCanEdit([ro], b(200, 10))).toBe(true);
  expect(diagramRegionCanDrop([ro], b(90, 90))).toBe(false);
  expect(diagramRegionCanDrop([ro], b(300, 300))).toBe(true);
  expect(diagramRegions.remove(diagramRegions.add([], ro), 'ro')).toEqual([]);
  const bay = {
    id: 'bay',
    rect: b(0, 0, 100, 100),
    flags: { keepInside: true },
    assigned: ['m1'],
  };
  expect(diagramRegionCheckMove([bay], 'm1', b(95, 0)).reason).toBe(
    'keepInside:bay',
  );
  expect(diagramRegionCheckMove([bay], 'm1', b(10, 10)).ok).toBe(true);
  expect(diagramRegionCheckMove([bay], 'other', b(500, 0)).ok).toBe(true);
  expect(
    diagramRegionCheckMove(
      [{ id: 'w', rect: b(0, 0, 50, 50), flags: { keepOut: true } }],
      'x',
      b(10, 10),
    ).reason,
  ).toBe('keepOut:w');
});
test('layer output flags', () => {
  const l = [
    { id: 'a' },
    { id: 'review', exportable: false },
    { id: 'g', printable: false },
  ];
  expect(diagramLayersForOutput(l, 'export')).toEqual(['a', 'g']);
  expect(diagramLayersForOutput(l, 'print')).toEqual(['a', 'review']);
  expect(diagramLayersForOutput(l, 'export', ['review'])).toEqual(['review']);
});
test('level of detail', () => {
  expect(diagramLevelOfDetail(1).shadows).toBe(true);
  expect(diagramLevelOfDetail(0.4)).toMatchObject({
    level: 'medium',
    shadows: false,
    templates: false,
  });
  expect(diagramLevelOfDetail(0.1)).toMatchObject({
    level: 'low',
    icons: false,
  });
});
test('keyboard connect', () => {
  const order = ['a', 'b', 'c'];
  let s = diagramKeyConnectInitial('a');
  for (const k of ['c', 'Tab', 'Enter']) s = diagramKeyConnectStep(s, k, order);
  expect(s.created).toEqual([{ from: 'a', to: 'b' }]);
  expect(s.mode).toBe('idle');
  s = diagramKeyConnectStep(
    diagramKeyConnectStep(s, 'c', order),
    'Escape',
    order,
  );
  expect(s.mode).toBe('idle');
  expect(
    diagramKeyConnectStep(diagramKeyConnectInitial('a'), 'ArrowLeft', order)
      .focus,
  ).toBe('c');
});
test('labels', () => {
  const p = diagramNodeLabelPosition(b(0, 0, 100, 40), 'Hi', { fontSize: 10 });
  expect(p.y).toBe(15);
  expect(
    diagramNodeLabelPosition(b(0, 0, 100, 40), 'Hi', { align: 'start' }).x,
  ).toBe(8);
  const ls = diagramEdgeLabels(
    [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
    ],
    [
      { id: 's', text: '1', position: 'source' },
      { id: 'm', text: 'places', position: 'middle', offset: 10 },
      { id: 't', text: '0..*', position: 'target' },
    ],
  );
  expect(ls.map((l) => Math.round(l.x))).toEqual([10, 50, 90]);
  expect(ls[1]!.y).toBe(10);
  expect(
    diagramEdgeLabels(
      [
        { x: 100, y: 0 },
        { x: 0, y: 0 },
      ],
      [{ id: 'm', text: 'x', position: 'middle' }],
    )[0]!.rotation,
  ).toBe(0);
  expect(
    diagramUpdateLabel([{ id: 'm', text: 'a', position: 'middle' }], 'm', {
      text: 'b',
    })[0]!.text,
  ).toBe('b');
});
