// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  clampPanelSize,
  createConstrainedPanels,
  describePanelConstraints,
  panelResizeLimitMessages,
  resolvePanelConstraints,
  type ConstrainedPanel,
  type PanelConstraintViolation,
} from './panel-constraints.js';

const panels = (): ConstrainedPanel[] => [
  { id: 'chart', x: 0, y: 0, w: 5, h: 3, minW: 3, minH: 2 },
  { id: 'kpi', x: 8, y: 0, w: 3, h: 2, maxW: 4, maxH: 2 },
];

function setup() {
  const warnings: string[] = [];
  const seen: PanelConstraintViolation[] = [];
  const controller = createConstrainedPanels({
    columns: 12,
    panels: panels(),
    warn: (m) => warnings.push(m),
  });
  controller.on('constraintViolation', (v) => seen.push(v));
  return { controller, warnings, seen };
}

describe('DASH-A02-F05 min/max constraints', () => {
  it('clamps below the minimum and fires constraintViolation once', () => {
    const { controller, seen } = setup();
    const result = controller.updatePanel('chart', { w: 1, h: 1 });
    expect(result).toMatchObject({ w: 3, h: 2 });
    expect(seen).toHaveLength(1);
    expect(seen[0]).toMatchObject({
      id: 'chart',
      requested: { w: 1, h: 1 },
      applied: { w: 3, h: 2 },
    });
  });

  it('clamps above the maximum and stays silent inside the range', () => {
    const { controller, seen } = setup();
    expect(controller.updatePanel('kpi', { w: 12, h: 8 })).toMatchObject({ w: 4, h: 2 });
    expect(seen).toHaveLength(1);
    controller.updatePanel('chart', { w: 12, h: 8 });
    expect(seen).toHaveLength(1);
  });

  it('never leaves the range after a series of requests (drag resize path)', () => {
    const { controller } = setup();
    for (const [w, h] of [[0, 0], [1, 9], [50, 1], [4, 4], [-3, 100]] as const) {
      const out = controller.updatePanel('kpi', { w, h });
      const c = controller.getConstraints('kpi');
      expect(out.w).toBeGreaterThanOrEqual(c.minW);
      expect(out.w).toBeLessThanOrEqual(c.maxW);
      expect(out.h).toBeGreaterThanOrEqual(c.minH);
      expect(out.h).toBeLessThanOrEqual(c.maxH);
    }
    expect(clampPanelSize({ w: 1, h: 1 }, controller.getConstraints('chart'))).toEqual({
      w: 3,
      h: 2,
    });
  });

  it('caps constraints larger than the column count', () => {
    const { constraints } = resolvePanelConstraints({ minW: 20, maxW: 30 }, 12);
    expect(constraints).toMatchObject({ minW: 12, maxW: 12 });
  });

  it('re-evaluates the current size when a constraint changes', () => {
    const { controller, seen } = setup();
    const out = controller.updatePanel('kpi', { maxW: 2 });
    expect(out.w).toBe(2);
    expect(seen).toHaveLength(1);
    expect(seen[0]).toMatchObject({ requested: { w: 3, h: 2 }, applied: { w: 2, h: 2 } });
  });

  it('raises max to min and warns when min exceeds max', () => {
    const result = resolvePanelConstraints({ minW: 5, maxW: 2 }, 12);
    expect(result.constraints.maxW).toBe(5);
    expect(result.warnings).toHaveLength(1);
    const { controller, warnings } = setup();
    controller.updatePanel('chart', { minH: 4, maxH: 2 });
    expect(warnings.length).toBeGreaterThan(0);
    expect(controller.getConstraints('chart').maxH).toBe(4);
  });

  it('ignores zero and negative constraint values', () => {
    expect(resolvePanelConstraints({ minW: 0, minH: -1, maxH: -3 }, 12).constraints).toEqual({
      minW: 1,
      minH: 1,
      maxW: 12,
      maxH: Infinity,
    });
  });

  it('clamps an invalid initial size without firing an event', () => {
    const controller = createConstrainedPanels({
      columns: 12,
      panels: [{ id: 'a', x: 0, y: 0, w: 1, h: 1, minW: 3, minH: 2 }],
    });
    expect(controller.getPanels()[0]).toMatchObject({ w: 3, h: 2 });
  });

  it('throws for unknown ids and non-finite sizes', () => {
    const { controller } = setup();
    expect(() => controller.updatePanel('nope', { w: 1 })).toThrow(RangeError);
    expect(() => controller.updatePanel('kpi', { w: Number.NaN })).toThrow(RangeError);
  });

  it('announces the limit that was reached', () => {
    expect(panelResizeLimitMessages({ w: 1, h: 5 }, { w: 3, h: 4 })).toEqual([
      'Minimum width reached',
      'Maximum height reached',
    ]);
    expect(panelResizeLimitMessages({ w: 3, h: 2 }, { w: 3, h: 2 })).toEqual([]);
  });

  it('describes current, min and max sizes for aria-description', () => {
    const { constraints } = resolvePanelConstraints({ minW: 3, minH: 2, maxW: 8 }, 12);
    expect(describePanelConstraints({ w: 4, h: 3 }, constraints)).toBe(
      'Current size 4 by 3. Minimum 3 by 2. Maximum 8 by any.',
    );
  });
});