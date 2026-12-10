import { expect, test } from 'vitest';
import { fanOutOffsets, nearestSide, portExitVector, rectAnchorToward } from './anchors.js';

test('fan out is centred and symmetric', () => {
  expect(fanOutOffsets(0)).toEqual([]);
  expect(fanOutOffsets(1)).toEqual([0]);
  expect(fanOutOffsets(3, 10)).toEqual([-10, 0, 10]);
  expect(fanOutOffsets(2, 10)).toEqual([-5, 5]);
});
test('exit vectors, sides and floating anchors', () => {
  expect(portExitVector('left')).toEqual({ x: -1, y: 0 });
  const r = { x: 0, y: 0, width: 100, height: 40 };
  expect(nearestSide(r, { x: 300, y: 20 })).toBe('right');
  expect(nearestSide(r, { x: 50, y: -90 })).toBe('top');
  expect(rectAnchorToward(r, { x: 300, y: 20 })).toEqual({ x: 100, y: 20 });
  expect(rectAnchorToward(r, { x: 50, y: 200 })).toEqual({ x: 50, y: 40 });
});
