import { describe, expect, it } from 'vitest';
import {
  containerHeight,
  itemBox,
  resolveGeometry,
  resolvePadding,
} from './padding.js';

describe('resolvePadding', () => {
  it('applies a number to all four sides', () => {
    expect(resolvePadding(20)).toEqual({
      top: 20,
      right: 20,
      bottom: 20,
      left: 20,
    });
  });

  it('supports [vertical, horizontal]', () => {
    expect(resolvePadding([10, 20])).toEqual({
      top: 10,
      right: 20,
      bottom: 10,
      left: 20,
    });
  });

  it('supports [top, right, bottom, left]', () => {
    expect(resolvePadding([1, 2, 3, 4])).toEqual({
      top: 1,
      right: 2,
      bottom: 3,
      left: 4,
    });
  });

  it('defaults missing and invalid sides to 0', () => {
    expect(resolvePadding()).toEqual({ top: 0, right: 0, bottom: 0, left: 0 });
    expect(resolvePadding({ top: 5, left: -3, right: NaN })).toEqual({
      top: 5,
      right: 0,
      bottom: 0,
      left: 0,
    });
  });

  it('rejects arrays with an unsupported length', () => {
    expect(() => resolvePadding([1, 2, 3] as never)).toThrow(RangeError);
  });
});

describe('padded geometry', () => {
  const base = { containerWidth: 400, columns: 4, rowHeight: 50 };

  it('excludes padding from the available width', () => {
    const geometry = resolveGeometry({ ...base, padding: 20 });
    expect(geometry.availableWidth).toBe(360);
    expect(geometry.columnWidth).toBe(90);
  });

  it('offsets an item at x=0 by padding.left and accounts for the gap', () => {
    const plain = resolveGeometry({ ...base, padding: 20 });
    expect(itemBox(plain, { x: 0, y: 0, w: 1, h: 1 })).toEqual({
      left: 20,
      top: 20,
      width: 90,
      height: 50,
    });
    const gapped = resolveGeometry({ ...base, padding: 20, gap: 10 });
    expect(itemBox(gapped, { x: 1, y: 0, w: 2, h: 1 })).toMatchObject({
      left: 112.5,
      width: 175,
    });
  });

  it('includes top and bottom padding in the container height', () => {
    const geometry = resolveGeometry({ ...base, padding: 20, gap: 10 });
    const layout = [
      { x: 0, y: 0, w: 1, h: 2 },
      { x: 1, y: 2, w: 1, h: 1 },
    ];
    // 3 rows * 50 + 2 gaps * 10 + 20 + 20
    expect(containerHeight(geometry, layout)).toBe(210);
    expect(containerHeight(geometry, [])).toBe(40);
  });

  it('uses padding.right as the start offset in RTL (asymmetric padding)', () => {
    const geometry = resolveGeometry({
      ...base,
      padding: { top: 0, right: 30, bottom: 0, left: 10 },
      rtl: true,
    });
    expect(geometry.inlineStart).toBe(30);
    const box = itemBox(geometry, { x: 0, y: 0, w: 1, h: 1 });
    expect(box.left).toBe(280);
    expect(400 - (box.left + box.width)).toBe(30);
  });

  it('clamps the available width when padding exceeds the container', () => {
    const geometry = resolveGeometry({
      containerWidth: 30,
      columns: 4,
      rowHeight: 50,
      padding: 20,
    });
    expect(geometry.availableWidth).toBe(0);
    expect(geometry.columnWidth).toBe(0);
  });

  it('rejects invalid options', () => {
    expect(() => resolveGeometry({ ...base, columns: 0 })).toThrow(RangeError);
  });
});