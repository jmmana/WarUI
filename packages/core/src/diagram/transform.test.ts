import { describe, expect, it } from 'vitest';
import { alignmentGuides, angleToPoint, handleHitSize, handleLabel, lassoSelect, marqueeSelect, resizeRect, rotatedBounds, snapAngle, transformGroup, unionRect } from './transform.js';

const r = { x: 0, y: 0, width: 100, height: 50 };
describe('transform', () => {
  it('marquee', () => {
    const items = [{ id: 'a', ...r }, { id: 'b', x: 200, y: 0, width: 10, height: 10 }];
    expect(marqueeSelect(items, { x: 90, y: 0, width: 50, height: 50 })).toEqual(['a']);
    expect(marqueeSelect(items, { x: 90, y: 0, width: 50, height: 50 }, 'contain')).toEqual([]);
  });
  it('lasso', () => {
    const poly = [{ x: -10, y: -10 }, { x: 120, y: -10 }, { x: 120, y: 80 }, { x: -10, y: 80 }];
    expect(lassoSelect([{ id: 'a', ...r }, { id: 'b', x: 500, y: 0, width: 10, height: 10 }], poly)).toEqual(['a']);
  });
  it('resize clamps, aspect, centre', () => {
    expect(resizeRect(r, 'e', 20, 0).width).toBe(120);
    expect(resizeRect(r, 'w', 30, 0)).toMatchObject({ x: 30, width: 70 });
    expect(resizeRect(r, 'e', -99, 0, { minWidth: 40 }).width).toBe(40);
    expect(resizeRect(r, 'se', 100, 0, { keepAspect: true })).toMatchObject({ width: 200, height: 100 });
    expect(resizeRect(r, 'e', 10, 0, { fromCenter: true })).toMatchObject({ x: -10, width: 120 });
  });
  it('rotate', () => {
    expect(angleToPoint(r, { x: 150, y: 25 })).toBeCloseTo(90);
    expect(snapAngle(52, 15)).toBe(45);
    expect(rotatedBounds(r, 90).width).toBeCloseTo(50);
  });
  it('group and guides', () => {
    expect(unionRect([r, { x: 100, y: 0, width: 100, height: 50 }])?.width).toBe(200);
    expect(transformGroup([r], r, { x: 0, y: 0, width: 200, height: 50 })[0]!.width).toBe(200);
    const g = alignmentGuides({ x: 103, y: 200, width: 20, height: 20 }, [r]);
    expect(g.dx).toBe(-3);
    expect(g.guides.length).toBeGreaterThan(0);
  });
  it('touch hit area and label', () => {
    expect(handleHitSize(8, 'touch')).toBe(44);
    expect(handleHitSize(8, 'mouse')).toBe(8);
    expect(handleLabel('ne')).toBe('Resize north-east');
  });
});
