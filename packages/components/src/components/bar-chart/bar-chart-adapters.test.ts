import { describe, expect, it, vi } from 'vitest';
import {
  barChartAction,
  bundleSize,
  checkBudget,
  deferHydration,
  solidBinding,
  themeCss,
  validateAdapter,
} from './bar-chart-adapters.js';
import { createBarChart } from './bar-chart-core.js';

const opts = {
  data: [{ m: 'A', v: 1 }],
  categoryKey: 'm',
  series: [{ key: 'v' }],
  idPrefix: 'a',
};
describe('adapters', () => {
  it('svelte action mounts and tears down', () => {
    const el = document.createElement('div');
    const action = barChartAction(el, opts);
    expect(el.querySelector('svg')).not.toBeNull();
    action.destroy();
    expect(el.childNodes).toHaveLength(0);
  });
  it('solid binding applies only changed keys', () => {
    const el = document.createElement('div');
    const apply = solidBinding(createBarChart(el, opts));
    expect(apply({ width: 100 })).toEqual(['width']);
    expect(apply({ width: 100, height: 50 })).toEqual(['height']);
  });
  it('defers hydration until interaction, once', () => {
    const el = document.createElement('div');
    const fn = vi.fn();
    deferHydration(el, 'interaction', fn);
    expect(fn).not.toHaveBeenCalled();
    el.dispatchEvent(new Event('focusin'));
    el.dispatchEvent(new Event('pointerenter'));
    expect(fn).toHaveBeenCalledTimes(1);
  });
  it('budgets, theme and contract', () => {
    expect(bundleSize(['hydrate'])).toBe(11700);
    expect(checkBudget(['core'], 5000).ok).toBe(false);
    expect(themeCss('war-bar-chart', { '--a': 'b', x: 'y' })).toBe(
      'war-bar-chart{--a:b;}',
    );
    expect(validateAdapter({ name: 'x' })).toEqual([
      'mount',
      'update',
      'destroy',
    ]);
  });
});
