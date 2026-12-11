import { expect, test } from 'vitest';
import {
  diagramDragFeedback,
  diagramEdgeHoverStyle,
  diagramEmphasis,
  diagramEnterExit,
  diagramFlowOffset,
  diagramGroupCollapseTween,
  diagramMorphRoute,
  diagramNodeHoverStyle,
  diagramParticles,
  diagramPulse,
  diagramResample,
  diagramSelectionTransition,
  diagramStagger,
  diagramStatusVisual,
} from './motion-effects.js';

test('hover, selection, pulse', () => {
  expect(
    diagramNodeHoverStyle({ hovered: true, focused: false }),
  ).toMatchObject({ outline: true, scale: 1 });
  expect(
    diagramNodeHoverStyle({ hovered: false, focused: true }, { mode: 'scale' }),
  ).toMatchObject({ scale: 1.05, focusRing: true });
  expect(
    diagramNodeHoverStyle(
      { hovered: true, focused: false },
      { mode: 'elevate' },
    ).elevation,
  ).toBe(4);
  expect(diagramEdgeHoverStyle(true, { highlightPorts: true })).toEqual({
    strokeWidth: 3.5,
    raised: true,
    highlightPorts: true,
  });
  expect(diagramEdgeHoverStyle(false).strokeWidth).toBe(2);
  expect(diagramSelectionTransition(0.5)).toEqual({
    outline: 1.5,
    fill: 0.075,
  });
  expect(diagramSelectionTransition(9).outline).toBe(3);
  expect(diagramPulse(750, { periodMs: 1500 })).toEqual({
    scale: 1.2,
    opacity: 0.5,
    steady: false,
  });
  expect(diagramPulse(750, { reducedMotion: true }).steady).toBe(true);
});
test('emphasis, enter/exit, collapse, stagger', () => {
  const edges = [
    { from: 'a', to: 'b' },
    { from: 'b', to: 'c' },
    { from: 'c', to: 'd' },
  ];
  expect(diagramEmphasis(edges, 'a', { hops: 2 }).nodes.sort()).toEqual([
    'a',
    'b',
    'c',
  ]);
  expect(diagramEmphasis(edges, 'a', { to: 'd' }).nodes).toEqual([
    'a',
    'b',
    'c',
    'd',
  ]);
  expect(diagramEmphasis(edges, 'a', { to: 'zz' }).nodes).toEqual([]);
  expect(diagramEnterExit(0.5, 'scale', 'enter')).toEqual({
    opacity: 0.5,
    scale: 0.75,
    offset: null,
  });
  expect(diagramEnterExit(1, 'fade', 'exit').opacity).toBe(0);
  expect(
    diagramEnterExit(0.5, 'grow', 'enter', { x: 0, y: 0 }, { x: 100, y: 100 })
      .offset,
  ).toEqual({ x: 50, y: 50 });
  expect(
    diagramGroupCollapseTween(
      { x: 0, y: 0, width: 100, height: 50 },
      { x: 0, y: 0, width: 200, height: 100 },
      1,
    ),
  ).toEqual({ x: 100, y: 50, width: 0, height: 0, opacity: 0 });
  const items = [
    { id: 'a', level: 0, index: 0 },
    { id: 'b', level: 1, index: 0 },
    { id: 'c', level: 1, index: 1 },
  ];
  expect(diagramStagger(items, 50)).toEqual({ a: 0, b: 50, c: 50 });
  expect(diagramStagger(items, 50, 'sibling')).toEqual({ a: 0, b: 0, c: 50 });
});
test('flow, particles, morph', () => {
  expect(diagramFlowOffset(0)).toEqual({
    dashArray: '8 6',
    offset: -0,
    animated: true,
  });
  expect(diagramFlowOffset(500, { speed: 10 }).offset).toBe(-5);
  expect(
    diagramFlowOffset(500, { speed: 10, direction: 'backward' }).offset,
  ).toBe(5);
  expect(diagramFlowOffset(500, { reducedMotion: true }).animated).toBe(false);
  const route = [
    { x: 0, y: 0 },
    { x: 100, y: 0 },
  ];
  const p = diagramParticles(route, 500, { count: 2, speed: 100 });
  expect(p).toEqual([
    { x: 50, y: 0 },
    { x: 0, y: 0 },
  ]);
  expect(diagramParticles(route, 0, { rate: 2 })).toHaveLength(2);
  expect(
    diagramResample(
      [
        { x: 0, y: 0 },
        { x: 10, y: 0 },
      ],
      3,
    ).map((q) => q.x),
  ).toEqual([0, 5, 10]);
  expect(diagramResample([{ x: 1, y: 1 }], 3)).toHaveLength(3);
  const m = diagramMorphRoute(
    [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
    ],
    [
      { x: 0, y: 10 },
      { x: 10, y: 10 },
    ],
    0.5,
    3,
  );
  expect(m.map((q) => q.y)).toEqual([5, 5, 5]);
});
test('drag feedback and status', () => {
  expect(diagramDragFeedback(true, { id: 'g', accepts: false })).toMatchObject({
    lifted: true,
    dropTarget: { id: 'g', state: 'invalid' },
  });
  expect(diagramDragFeedback(false, null)).toMatchObject({
    lifted: false,
    shadow: 0,
    dropTarget: null,
  });
  expect(diagramStatusVisual('busy', 250)).toMatchObject({
    token: 'info',
    animated: true,
    rotation: 90,
  });
  expect(diagramStatusVisual('error', 0, true)).toMatchObject({
    animated: false,
    shake: 0,
  });
  expect(diagramStatusVisual('ok').badge).toBe('check');
});
