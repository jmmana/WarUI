import { expect, test } from 'vitest';
import { createDiagramModel } from './model.js';
import { deserializeDiagram, serializeDiagram } from './serialization.js';
import {
  DiagramPatternRegistry,
  diagramPatterns,
  normalizeDiagramDashArray,
  normalizeDiagramGradient,
  normalizeDiagramShadow,
  resolveDiagramNodeStyle,
  sanitizeDiagramPaint,
  type DiagramStyleLayers,
} from './style.js';

test('DIAG-A02-F18 resolves theme, shape, class, node and state layers in order', () => {
  const layers: DiagramStyleLayers = {
    theme: {
      fill: 'white',
      stroke: 'gray',
      strokeWidth: 1,
      states: { selected: { stroke: 'blue' } },
    },
    shape: 'flow.decision',
    shapeDefinition: { fill: 'ivory' },
    shapeDefaults: { fill: 'gold', strokeWidth: 2 },
    classes: [
      ['critical', { stroke: 'red', states: { hover: { strokeWidth: 4 } } }],
      ['missing', undefined],
      ['external', { strokeDasharray: [4, 2] }],
    ],
    node: { fill: 'tomato', states: { selected: { strokeWidth: 5 } } },
  };
  expect(resolveDiagramNodeStyle(layers)).toEqual({
    style: {
      fill: 'tomato',
      stroke: 'red',
      strokeWidth: 2,
      strokeDasharray: [4, 2],
    },
    sources: {
      fill: 'node',
      stroke: 'class:critical',
      strokeWidth: 'shape:flow.decision',
      strokeDasharray: 'class:external',
    },
  });
  const active = resolveDiagramNodeStyle({
    ...layers,
    states: ['selected', 'hover'],
  });
  // Selected is stronger than hover whatever the order they are given in.
  expect(active.style).toMatchObject({
    fill: 'tomato',
    stroke: 'blue',
    strokeWidth: 5,
  });
  expect(active.sources).toMatchObject({
    fill: 'node',
    stroke: 'state:selected',
    strokeWidth: 'state:selected',
  });
  expect(
    resolveDiagramNodeStyle({ ...layers, states: ['hover'] }).sources
      .strokeWidth,
  ).toBe('state:hover');
  expect(resolveDiagramNodeStyle({})).toEqual({ style: {}, sources: {} });
});

test('DIAG-A02-F04 accepts CSS colours and rejects values that load resources or inject CSS', () => {
  for (const value of [
    '#1d4ed8',
    'rgb(0 0 0 / 50%)',
    'none',
    'transparent',
    'var(--war-diagram-node-fill, #fff)',
    'color-mix(in srgb, red 40%, white)',
  ])
    expect(sanitizeDiagramPaint(value)).toBe(value);
  expect(sanitizeDiagramPaint('  red ')).toBe('red');
  for (const value of [
    'url(https://example.test/x.svg#a)',
    'red; background: blue',
    'red}',
    'URL (x)',
    '',
    7,
    null,
    'a'.repeat(201),
  ])
    expect(sanitizeDiagramPaint(value)).toBeUndefined();
});

test('DIAG-A02-F05 normalizes gradients and offers built-in patterns', () => {
  expect(
    normalizeDiagramGradient({
      type: 'linear',
      angle: 45,
      stops: [
        { offset: 2, color: 'blue' },
        { offset: 0, color: 'red', opacity: 0.5 },
        { offset: 0.5, color: 'url(x)' },
      ],
    }),
  ).toEqual({
    type: 'linear',
    angle: 45,
    stops: [
      { offset: 0, color: 'red', opacity: 0.5 },
      { offset: 1, color: 'blue', opacity: 1 },
    ],
  });
  expect(
    normalizeDiagramGradient({ type: 'radial', stops: [] }),
  ).toBeUndefined();
  expect(normalizeDiagramGradient({ type: 'linear' } as never)).toBeUndefined();
  expect(diagramPatterns.list()).toEqual([
    'hatch',
    'cross-hatch',
    'dots',
    'grid',
    'horizontal',
    'vertical',
  ]);
  const registry = new DiagramPatternRegistry();
  registry.register('Waves', { size: 10, path: 'M0 5Q2.5 0 5 5T10 5' });
  expect(registry.get('waves')?.size).toBe(10);
  expect(registry.get(3)).toBeUndefined();
  expect(() => registry.register('bad', { size: 0, path: '' })).toThrow('size');
  expect(registry.unregister('waves')).toBe(true);
});

test('DIAG-A02-F06 and F07 normalize dash patterns and shadows', () => {
  expect(normalizeDiagramDashArray([6, 3])).toBe('6 3');
  expect(normalizeDiagramDashArray('4, 2 1')).toBe('4 2 1');
  for (const value of [[-1, 2], 'a b', [0, 0], [], undefined, 5])
    expect(normalizeDiagramDashArray(value)).toBeUndefined();
  expect(normalizeDiagramShadow({})).toEqual({
    offsetX: 0,
    offsetY: 2,
    blur: 6,
    spread: 0,
    color: '#000',
    opacity: 0.25,
  });
  expect(
    normalizeDiagramShadow({
      blur: -4,
      spread: 500,
      opacity: 3,
      color: 'url(x)',
      offsetX: 8,
    }),
  ).toEqual({
    offsetX: 8,
    offsetY: 2,
    blur: 0,
    spread: 100,
    color: '#000',
    opacity: 1,
  });
  expect(normalizeDiagramShadow(false)).toBeUndefined();
  expect(normalizeDiagramShadow(undefined)).toBeUndefined();
});

test('DIAG-A02-F27 shapes, parameters, styles and classes survive a JSON round trip', () => {
  const node = {
    id: 'a',
    type: 'task',
    x: 1,
    y: 2,
    width: 120,
    height: 80,
    shape: 'geo.star',
    shapeParams: { points: 7, innerRatio: 0.5 },
    path: {
      d: 'M0 0L1 1Z',
      viewBox: { x: 0, y: 0, width: 1, height: 1 },
      preserveAspectRatio: true,
    },
    classes: ['critical'],
    disabled: true,
    minWidth: 40,
    maxHeight: 200,
    style: {
      cornerRadius: [4, '10%'],
      fill: {
        type: 'linear' as const,
        angle: 90,
        stops: [
          { offset: 0, color: 'red' },
          { offset: 1, color: 'blue', opacity: 0.4 },
        ],
      },
      stroke: 'var(--war-color-primary)',
      strokeDasharray: [4, 2],
      strokeAlignment: 'inside' as const,
      shadow: { offsetY: 4, blur: 8 },
      states: {
        hover: { fill: { type: 'pattern' as const, pattern: 'hatch' } },
      },
    },
  };
  const restored = deserializeDiagram(
    serializeDiagram(createDiagramModel({ nodes: [node], connectors: [] })),
  );
  expect(restored.model.nodes).toEqual([node]);
});
