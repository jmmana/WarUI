import { describe, expect, it } from 'vitest';
import { WarBarChart } from './war-bar-chart.js';

describe('wrapper API parity', () => {
  it('exposes getInstance and the public methods on the prototype', () => {
    const proto = WarBarChart.prototype as unknown as Record<string, unknown>;
    for (const name of [
      'getInstance',
      'describeLayout',
      'getDataTable',
      'getSecurityReport',
    ])
      expect(typeof proto[name]).toBe('function');
  });
});
