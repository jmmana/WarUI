import { describe, expect, it } from 'vitest';
import { navigateDiagramDirection, orderDiagramItems, stepDiagramOrder } from './a11y.js';

const it_ = (id: string, x: number, y: number) => ({ id, x, y, width: 100, height: 50 });
const items = [it_('c', 0, 0), it_('r', 200, 0), it_('rd', 200, 120), it_('far', 900, 10), it_('d', 0, 150)];

describe('spatial arrow navigation', () => {
  it('picks the lowest weighted score inside the cone', () => {
    expect(navigateDiagramDirection(items, 'c', 'right')).toBe('r');
    expect(navigateDiagramDirection(items, 'c', 'down')).toBe('d');
  });
  it('returns undefined when nothing lies in that direction', () => {
    expect(navigateDiagramDirection(items, 'c', 'left')).toBeUndefined();
    expect(navigateDiagramDirection(items, 'c', 'up')).toBeUndefined();
  });
  it('a narrow cone excludes diagonal candidates', () => {
    const diag = [it_('a', 0, 0), it_('b', 150, 140)];
    expect(navigateDiagramDirection(diag, 'a', 'right', { coneAngle: 30 })).toBeUndefined();
    expect(navigateDiagramDirection(diag, 'a', 'right', { coneAngle: 90 })).toBe('b');
  });
  it('wraps to the far side', () => {
    expect(navigateDiagramDirection(items, 'far', 'right', { wrap: true })).toBe('c');
  });
  it('overlapping nodes still resolve deterministically', () => {
    const o = [it_('a', 0, 0), it_('b', 10, 0), it_('c', 10, 0)];
    expect(navigateDiagramDirection(o, 'a', 'right')).toBe('b');
  });
  it('order mode steps in reading order', () => {
    expect(orderDiagramItems(items).map((i) => i.id)).toEqual(['c', 'r', 'far', 'rd', 'd']);
    expect(stepDiagramOrder(items, 'd', 1, false)).toBeUndefined();
    expect(stepDiagramOrder(items, 'd', 1, true)).toBe('c');
  });
});
