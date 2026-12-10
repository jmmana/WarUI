import { describe, expect, test } from 'vitest';
import {
  applyLabelOverflow,
  avoidLabelCollisions,
  findTextRanges,
  labelDetailForZoom,
  labelRotation,
  pointAlongPolyline,
  renderLabelTemplate,
  validateLabelEdit,
  wrapDiagramLabel,
} from './label-text.js';

describe('wrapping and overflow', () => {
  test('wraps by word, breaks long words and keeps hard newlines', () => {
    expect(wrapDiagramLabel('alpha beta gamma', { maxWidth: 80 })).toEqual(['alpha beta', 'gamma']);
    expect(wrapDiagramLabel('abcdefghijklmnop', { maxWidth: 49 })).toEqual(['abcdefg', 'hijklmn', 'op']);
    expect(wrapDiagramLabel('a b\nc', { maxWidth: 500 })).toEqual(['a b', 'c']);
    expect(wrapDiagramLabel('one two', { maxWidth: 1, mode: 'none' })).toEqual(['one two']);
  });
  test('overflow modes', () => {
    const lines = ['one', 'two', 'three', 'four'];
    expect(applyLabelOverflow(lines, 2, 'ellipsis').lines).toEqual(['one', 'tw…']);
    expect(applyLabelOverflow(lines, 2, 'clip')).toMatchObject({ lines: ['one', 'two'], truncated: true });
    expect(applyLabelOverflow(lines, 2, 'grow').extraHeight).toBe(32);
    expect(applyLabelOverflow(lines, 2, 'shrink').scale).toBe(0.5);
  });
});

describe('editing and templates', () => {
  test('validation strips control characters and applies rules', () => {
    expect(validateLabelEdit('a\u0000b', {}).value).toBe('ab');
    expect(validateLabelEdit('  ', { required: true }).errors).toEqual(['required']);
    expect(validateLabelEdit('a\nb', { maxLines: 1 }).errors).toEqual(['too-many-lines']);
    expect(validateLabelEdit('abc', { maxLength: 2 }).valid).toBe(false);
  });
  test('template is text only and tolerates missing paths', () => {
    expect(renderLabelTemplate('{{name}} ({{meta.count}})', { name: '<b>x</b>', meta: { count: 3 } })).toBe('<b>x</b> (3)');
    expect(renderLabelTemplate('{{a.b.c}}', { a: null }, '-')).toBe('-');
  });
});

describe('geometry', () => {
  const line = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }];
  test('position and angle along a polyline', () => {
    expect(pointAlongPolyline(line, 0.5)).toMatchObject({ x: 100, y: 0 });
    expect(pointAlongPolyline(line, 0.75)).toMatchObject({ x: 100, y: 50, angle: 90 });
  });
  test('rotation keeps upright labels readable', () => {
    expect(labelRotation(180, 'upright')).toBe(0);
    expect(labelRotation(170, 'upright')).toBe(-10);
    expect(labelRotation(170, 'along')).toBe(170);
    expect(labelRotation(45, 'horizontal')).toBe(0);
  });
  test('collisions are stacked without overlap', () => {
    const out = avoidLabelCollisions([
      { id: 'a', x: 0, y: 0, width: 50, height: 10 },
      { id: 'b', x: 10, y: 4, width: 50, height: 10 },
      { id: 'c', x: 200, y: 0, width: 10, height: 10 },
    ]);
    expect(out[0]!.y).toBe(0);
    expect(out[1]!.y).toBeGreaterThanOrEqual(10);
    expect(out[2]!.y).toBe(0);
  });
  test('zoom detail and find ranges', () => {
    expect(labelDetailForZoom(1)).toBe('full');
    expect(labelDetailForZoom(0.5)).toBe('short');
    expect(labelDetailForZoom(0.2)).toBe('hidden');
    expect(findTextRanges('Árbol y arbol', 'arbol')).toEqual([{ start: 0, end: 5 }, { start: 8, end: 13 }]);
  });
});
