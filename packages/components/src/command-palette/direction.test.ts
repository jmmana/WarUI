import { afterEach, expect, test } from 'vitest';
import {
  applyDirection,
  resolveDirection,
  resolvePlacement,
  resolveSide,
  splitterDelta,
} from './direction.js';

afterEach(() => document.body.replaceChildren());

test('start and end resolve according to the direction', () => {
  expect(resolveSide('start', 'ltr')).toBe('left');
  expect(resolveSide('end', 'ltr')).toBe('right');
  expect(resolveSide('start', 'rtl')).toBe('right');
  expect(resolveSide('end', 'rtl')).toBe('left');
});

test('logical main-axis placements are mirrored and alignments are kept', () => {
  expect(resolvePlacement('end', 'rtl')).toBe('left');
  expect(resolvePlacement('start-start', 'rtl')).toBe('right-start');
  expect(resolvePlacement('bottom-start', 'rtl')).toBe('bottom-start');
  expect(resolvePlacement('top', 'ltr')).toBe('top');
});

test('splitter arrows follow the visual direction', () => {
  // Preview at the end: right in ltr, so ArrowRight shrinks it.
  expect(splitterDelta('ArrowRight', 'ltr', 'end')).toBe(-1);
  expect(splitterDelta('ArrowLeft', 'ltr', 'end')).toBe(1);
  // Preview at the end: left in rtl, so ArrowRight grows it.
  expect(splitterDelta('ArrowRight', 'rtl', 'end')).toBe(1);
  expect(splitterDelta('ArrowLeft', 'rtl', 'end')).toBe(-1);
  // Preview at the start: right in rtl.
  expect(splitterDelta('ArrowRight', 'rtl', 'start')).toBe(-1);
  expect(splitterDelta('ArrowRight', 'ltr', 'start')).toBe(1);
  expect(splitterDelta('ArrowUp', 'ltr')).toBe(0);
});

test('explicit directions are returned as-is', () => {
  const host = document.createElement('div');
  host.dir = 'rtl';
  document.body.append(host);
  expect(resolveDirection('ltr', host)).toBe('ltr');
});

test('auto inherits from the closest ancestor, including across shadow roots', () => {
  const outer = document.createElement('div');
  outer.dir = 'rtl';
  const middle = document.createElement('div');
  middle.dir = 'auto';
  const child = document.createElement('span');
  middle.append(child);
  outer.append(middle);
  document.body.append(outer);
  expect(resolveDirection('auto', child)).toBe('rtl');

  const shadowHost = document.createElement('div');
  shadowHost.dir = 'ltr';
  const inner = document.createElement('span');
  shadowHost.attachShadow({ mode: 'open' }).append(inner);
  outer.append(shadowHost);
  expect(resolveDirection('auto', inner)).toBe('ltr');

  const bare = document.createElement('div');
  document.body.append(bare);
  expect(resolveDirection('auto', bare)).toBe('ltr');
});

test('a portaled root uses the host direction, not the portal target direction', () => {
  const hostArea = document.createElement('div');
  hostArea.dir = 'rtl';
  const host = document.createElement('div');
  hostArea.append(host);
  const portalTarget = document.createElement('div');
  portalTarget.dir = 'ltr';
  const root = document.createElement('div');
  portalTarget.append(root);
  document.body.append(hostArea, portalTarget);
  expect(applyDirection(root, host)).toBe('rtl');
  expect(root.dir).toBe('rtl');
});