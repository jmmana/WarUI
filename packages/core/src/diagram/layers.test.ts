import { expect, test } from 'vitest';
import {
  DEFAULT_DIAGRAM_LAYER, addDiagramLayer, arrangeDiagramOrder, diagramNodeOpacity, isDiagramNodeLocked, isDiagramNodeVisible,
  normalizeDiagramLayers, removeDiagramLayer, renameDiagramLayer, reorderDiagramLayer, sortDiagramNodesByLayer, updateDiagramLayer, diagramNodeLayer,
} from './layers.js';

const n = (id: string, data: Record<string, string | boolean> = {}) => ({ id, data });

test('the default layer always exists and comes first (F01)', () => {
  const layers = normalizeDiagramLayers([{ id: 'a' }, { id: 'a' }, { id: 'b', opacity: 4 }]);
  expect(layers.map((l) => l.id)).toEqual([DEFAULT_DIAGRAM_LAYER, 'a', 'b']);
  expect(layers[2]!.opacity).toBe(1);
  expect(diagramNodeLayer(n('x', { layer: 'nope' }), layers)).toBe(DEFAULT_DIAGRAM_LAYER);
});

test('create, rename, delete (F02)', () => {
  let l = normalizeDiagramLayers([]);
  l = addDiagramLayer(l, 'notes', 'Notes');
  expect(() => addDiagramLayer(l, 'notes')).toThrow();
  l = renameDiagramLayer(l, 'notes', 'Annotations');
  expect(l[1]!.name).toBe('Annotations');
  expect(removeDiagramLayer(l, 'notes')).toHaveLength(1);
  expect(() => removeDiagramLayer(l, DEFAULT_DIAGRAM_LAYER)).toThrow();
});

test('visibility, lock and opacity (F03, F04, F05, F13)', () => {
  let l = addDiagramLayer(normalizeDiagramLayers([]), 'a');
  l = updateDiagramLayer(l, 'a', { visible: false, locked: true, opacity: 0.4 });
  expect(isDiagramNodeVisible(n('x', { layer: 'a' }), l)).toBe(false);
  expect(isDiagramNodeVisible(n('x'), l)).toBe(true);
  expect(isDiagramNodeLocked(n('x', { layer: 'a' }), l)).toBe(true);
  expect(isDiagramNodeLocked(n('x', { locked: true }), l)).toBe(true);
  expect(isDiagramNodeLocked(n('x'), l)).toBe(false);
  expect(diagramNodeOpacity(n('x', { layer: 'a' }), l)).toBe(0.4);
  expect(updateDiagramLayer(l, 'a', { opacity: 9 })[1]!.opacity).toBe(1);
});

test('layers stack and sort nodes (F08, F06)', () => {
  let l = addDiagramLayer(addDiagramLayer(normalizeDiagramLayers([]), 'a'), 'b');
  const nodes = [n('1', { layer: 'b' }), n('2'), n('3', { layer: 'a' }), n('4', { layer: 'b' })];
  expect(sortDiagramNodesByLayer(nodes, l).map((x) => x.id)).toEqual(['2', '3', '1', '4']);
  l = reorderDiagramLayer(l, 'b', 0);
  expect(l.map((x) => x.id)).toEqual(['b', DEFAULT_DIAGRAM_LAYER, 'a']);
  expect(sortDiagramNodesByLayer(nodes, l).map((x) => x.id)).toEqual(['1', '4', '2', '3']);
});

test('arrange: forward, backward, front, back with multi-selection (F09, F10, F11)', () => {
  const o = ['a', 'b', 'c', 'd', 'e'];
  expect(arrangeDiagramOrder(o, ['b'], 'forward')).toEqual(['a', 'c', 'b', 'd', 'e']);
  expect(arrangeDiagramOrder(o, ['b'], 'backward')).toEqual(['b', 'a', 'c', 'd', 'e']);
  expect(arrangeDiagramOrder(o, ['b', 'd'], 'front')).toEqual(['a', 'c', 'e', 'b', 'd']);
  expect(arrangeDiagramOrder(o, ['b', 'd'], 'back')).toEqual(['b', 'd', 'a', 'c', 'e']);
  expect(arrangeDiagramOrder(o, ['b', 'c'], 'forward')).toEqual(['a', 'd', 'b', 'c', 'e']);
  expect(arrangeDiagramOrder(o, ['e'], 'forward')).toEqual(o);
  expect(arrangeDiagramOrder(o, ['zz'], 'front')).toEqual(o);
});

test('arrange inside a container only competes with siblings (F20)', () => {
  const o = ['a', 'x', 'b', 'y', 'c'];
  const scope = (id: string) => (['a', 'b', 'c'].includes(id) ? 'g1' : 'g2');
  expect(arrangeDiagramOrder(o, ['a'], 'front', scope)).toEqual(['b', 'x', 'c', 'y', 'a']);
});
