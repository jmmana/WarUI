import { expect, test } from 'vitest';
import {
  warButtonBudgetChanges,
  warButtonBudgetFailures,
  warButtonBudgetReport,
  warButtonCheckCompoundGraph,
  warButtonCheckSideEffects,
  warButtonCompareBenchmark,
  warButtonNonCompositorTransitions,
  warButtonPermanentWillChange,
  warButtonReachable,
  warButtonRobustMedian,
  warButtonUnexpectedModules,
} from './button-bundle.js';
import { buttonStyles } from './button-styles.js';

const graph = {
  core: ['css'],
  css: [],
  ripple: ['core'],
  icons: [],
  group: ['core'],
  split: ['core'],
  'toggle-group': ['core'],
};

test('A11-F01 side effects only list CSS and core pulls no optional module', () => {
  expect(warButtonCheckSideEffects({ sideEffects: ['*.css'] })).toEqual([]);
  expect(warButtonCheckSideEffects({ sideEffects: false })).toEqual([]);
  expect(warButtonCheckSideEffects({ sideEffects: ['a.js'] })).toHaveLength(1);
  expect(warButtonCheckSideEffects({})).toHaveLength(1);
  expect(warButtonUnexpectedModules(graph, 'core')).toEqual([]);
  expect(
    warButtonUnexpectedModules({ ...graph, core: ['css', 'ripple'] }, 'core'),
  ).toEqual(['ripple']);
});

test('A11-F03 compound modules import core and core never imports them', () => {
  expect(warButtonCheckCompoundGraph(graph)).toEqual([]);
  expect(warButtonReachable(graph, 'split')).toEqual(['core', 'css', 'split']);
  const bad = { ...graph, core: ['split'], split: [] };
  expect(warButtonCheckCompoundGraph(bad)).toEqual([
    'split must import core',
    'core imports split',
  ]);
});

test('A11-F04 budget report fails over budget and unknown modules', () => {
  const manifest = { core: { gzip: 3000, brotli: 2700 } };
  const rows = warButtonBudgetReport(manifest, [
    { module: 'core', gzip: 2400, brotli: 2000 },
    { module: 'extra', gzip: 10, brotli: 8 },
  ]);
  expect(rows[0]).toMatchObject({ headroom: 600, percent: 80, ok: true });
  expect(warButtonBudgetFailures(rows)).toHaveLength(1);
  const over = warButtonBudgetReport(manifest, [
    { module: 'core', gzip: 3001, brotli: 1 },
  ]);
  expect(over[0]?.ok).toBe(false);
  expect(
    warButtonBudgetChanges(manifest, { core: { gzip: 3100, brotli: 2700 } }),
  ).toEqual(['core']);
});

test('A11-F14 stylesheet transitions only transform and opacity', () => {
  const text = buttonStyles.cssText;
  expect(warButtonNonCompositorTransitions(text)).toEqual([]);
  expect(warButtonPermanentWillChange(text)).toBe(false);
  expect(
    warButtonNonCompositorTransitions(
      'a{transition: box-shadow 1s, opacity 1s}',
    ),
  ).toEqual(['box-shadow']);
  expect(warButtonPermanentWillChange('a{will-change: transform}')).toBe(true);
});

test('A11-F21 benchmark compares robust medians against a 10% threshold', () => {
  expect(warButtonRobustMedian([10, 10, 11, 10, 500])).toBe(10);
  expect(
    warButtonCompareBenchmark('mount', [100, 100, 100], [105, 106, 104]),
  ).toMatchObject({ regression: false });
  expect(
    warButtonCompareBenchmark('mount', [100, 100, 100], [115, 116, 114])
      .regression,
  ).toBe(true);
  expect(warButtonCompareBenchmark('new', [], [5]).note).toBe('no history');
});
