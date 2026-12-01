import { describe, expect, it } from 'vitest';
import {
  clampPreviewSize,
  isPreviewCollapsedByWidth,
  previewBounds,
  previewSeparatorAttributes,
  resizePreviewByKey,
  resolvePreviewCollapsed,
  resolvePreviewPosition,
  sizeFromPointer,
} from './preview-pane.js';

describe('previewBounds and clampPreviewSize', () => {
  it('keeps both panes at or above the minimum', () => {
    expect(previewBounds(30)).toEqual({ min: 30, max: 70 });
    expect(clampPreviewSize(5, 30)).toBe(30);
    expect(clampPreviewSize(95, 30)).toBe(70);
    expect(clampPreviewSize(50, 30)).toBe(50);
  });

  it('treats a minimum above 50 as 50', () => {
    expect(previewBounds(70)).toEqual({ min: 50, max: 50 });
    expect(clampPreviewSize(10, 70)).toBe(50);
  });

  it('turns a non-finite size into 50', () => {
    expect(clampPreviewSize(Number.NaN)).toBe(50);
  });
});

describe('resizePreviewByKey', () => {
  it('moves in 5% steps with the splitter direction (end, ltr)', () => {
    expect(resizePreviewByKey(40, 'ArrowLeft')).toBe(45);
    expect(resizePreviewByKey(40, 'ArrowRight')).toBe(35);
  });

  it('uses vertical arrows for the bottom position', () => {
    expect(resizePreviewByKey(40, 'ArrowUp', { position: 'bottom' })).toBe(45);
    expect(resizePreviewByKey(40, 'ArrowDown', { position: 'bottom' })).toBe(35);
    expect(resizePreviewByKey(40, 'ArrowLeft', { position: 'bottom' })).toBeUndefined();
  });

  it('mirrors horizontal arrows in rtl', () => {
    expect(resizePreviewByKey(40, 'ArrowRight', { rtl: true })).toBe(45);
    expect(resizePreviewByKey(40, 'ArrowLeft', { rtl: true })).toBe(35);
  });

  it('jumps to the minimum and maximum with Home and End', () => {
    expect(resizePreviewByKey(40, 'Home', { minSize: 25 })).toBe(25);
    expect(resizePreviewByKey(40, 'End', { minSize: 25 })).toBe(75);
  });

  it('never crosses the minimum size', () => {
    expect(resizePreviewByKey(22, 'ArrowRight')).toBe(20);
    expect(resizePreviewByKey(78, 'ArrowLeft')).toBe(80);
    expect(resizePreviewByKey(80, 'ArrowLeft')).toBe(80);
  });

  it('ignores other keys', () => {
    expect(resizePreviewByKey(40, 'a')).toBeUndefined();
  });
});

describe('sizeFromPointer', () => {
  it('computes the preview share from the pointer (end, ltr)', () => {
    expect(sizeFromPointer(600, 0, 1000)).toBe(40);
  });

  it('computes the preview share for rtl and bottom', () => {
    expect(sizeFromPointer(300, 0, 1000, { rtl: true })).toBe(30);
    expect(sizeFromPointer(150, 0, 200, { position: 'bottom' })).toBe(25);
  });

  it('clamps when the pointer leaves the container', () => {
    expect(sizeFromPointer(-500, 0, 1000)).toBe(80);
    expect(sizeFromPointer(5000, 0, 1000)).toBe(20);
  });

  it('keeps clamping when the container is resized mid-drag', () => {
    expect(sizeFromPointer(300, 0, 1000)).toBe(70);
    expect(sizeFromPointer(300, 0, 320)).toBe(20);
  });

  it('returns undefined for an empty container', () => {
    expect(sizeFromPointer(10, 0, 0)).toBeUndefined();
  });
});

describe('responsive rules', () => {
  it('resolves auto to bottom in a narrow container', () => {
    expect(resolvePreviewPosition('auto', 700)).toBe('bottom');
    expect(resolvePreviewPosition('auto', 900)).toBe('end');
    expect(resolvePreviewPosition('end', 300)).toBe('end');
    expect(resolvePreviewPosition('bottom', 2000)).toBe('bottom');
  });

  it('collapses below the breakpoint', () => {
    expect(isPreviewCollapsedByWidth(400, 480)).toBe(true);
    expect(isPreviewCollapsedByWidth(480, 480)).toBe(false);
    expect(isPreviewCollapsedByWidth(100, 0)).toBe(false);
  });

  it('lets the controlled prop always win', () => {
    expect(resolvePreviewCollapsed(false, true, true)).toBe(false);
    expect(resolvePreviewCollapsed(true, false, false)).toBe(true);
    expect(resolvePreviewCollapsed(undefined, false, true)).toBe(false);
    expect(resolvePreviewCollapsed(undefined, undefined, true)).toBe(true);
  });
});

describe('previewSeparatorAttributes', () => {
  it('describes the splitter', () => {
    expect(
      previewSeparatorAttributes(42.4, { label: 'Resize preview', minSize: 20 }),
    ).toEqual({
      role: 'separator',
      tabindex: '0',
      'aria-orientation': 'vertical',
      'aria-valuenow': '42',
      'aria-valuemin': '20',
      'aria-valuemax': '80',
      'aria-label': 'Resize preview',
    });
  });

  it('is horizontal for the bottom position and clamps the value', () => {
    const attrs = previewSeparatorAttributes(99, {
      label: 'x',
      position: 'bottom',
    });
    expect(attrs['aria-orientation']).toBe('horizontal');
    expect(attrs['aria-valuenow']).toBe('80');
  });
});