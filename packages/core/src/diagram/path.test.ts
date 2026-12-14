import { expect, test } from 'vitest';
import {
  DIAGRAM_PATH_MAX_LENGTH,
  flattenDiagramPath,
  getDiagramPathBounds,
  parseDiagramPath,
  scaleDiagramPath,
  validateDiagramPath,
} from './path.js';

test('DIAG-A02-F15 parses relative, shorthand and implicit commands into absolute ones', () => {
  expect(parseDiagramPath('m10 10 10 0v10h-10z')).toEqual([
    { type: 'M', x: 10, y: 10 },
    { type: 'L', x: 20, y: 10 },
    { type: 'L', x: 20, y: 20 },
    { type: 'L', x: 10, y: 20 },
    { type: 'Z' },
  ]);
  const curve = parseDiagramPath('M0 0Q10 0 10 10T20 20');
  expect(curve.map((command) => command.type)).toEqual(['M', 'C', 'C']);
  expect(curve[2]).toMatchObject({ x: 20, y: 20 });
});

test('DIAG-A02-F15 converts arcs to curves that stay on the ellipse', () => {
  const [circle] = flattenDiagramPath(
    'M0 50A50 50 0 1 1 100 50A50 50 0 1 1 0 50Z',
    16,
  );
  for (const point of circle!)
    expect(Math.hypot(point.x - 50, point.y - 50)).toBeCloseTo(50, 1);
  // Compact arc flags, as written by SVG minifiers.
  expect(parseDiagramPath('M0 0a5 5 0 0110 0').at(-1)).toMatchObject({
    x: 10,
    y: 0,
  });
});

test('DIAG-A02-F15 validates untrusted path data without throwing', () => {
  expect(validateDiagramPath('M0 0L10 10Z')).toEqual({ valid: true });
  expect(validateDiagramPath('L10 10').valid).toBe(false);
  expect(validateDiagramPath('M0 0 X 5').error).toContain(
    'Unknown path command',
  );
  expect(validateDiagramPath('M0 0 L 5').valid).toBe(false);
  expect(validateDiagramPath('M0 0A5 5 0 2 1 10 0').error).toContain(
    'Arc flags',
  );
  expect(validateDiagramPath('').valid).toBe(false);
  expect(validateDiagramPath(undefined).valid).toBe(false);
  expect(
    validateDiagramPath(`M0 0${'L1 1'.repeat(DIAGRAM_PATH_MAX_LENGTH / 4)}`)
      .error,
  ).toContain('too long');
});

test('DIAG-A02-F15 scales a view box onto a node, optionally keeping proportions', () => {
  const room = 'M0 0H20V10H10V20H0Z';
  expect(getDiagramPathBounds(room)).toEqual({
    x: 0,
    y: 0,
    width: 20,
    height: 20,
  });
  const box = { x: 0, y: 0, width: 20, height: 20 };
  expect(scaleDiagramPath(room, box, 200, 100)).toBe(
    'M0 0L200 0L200 50L100 50L100 100L0 100Z',
  );
  expect(
    getDiagramPathBounds(scaleDiagramPath(room, box, 200, 100, true)),
  ).toEqual({
    x: 50,
    y: 0,
    width: 100,
    height: 100,
  });
});
