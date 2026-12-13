import { describe, expect, it } from 'vitest';
import {
  gridRegisteredChartTypes,
  gridRegisterChartType,
  gridRenderChartType,
} from './chart-type-catalogue.js';

gridRegisterChartType('radar', {
  requires: ['axes', 'values'],
  render: (d) => `radar ${d.values?.length ?? 0}`,
});
describe('chart catalogue', () => {
  it('registers and renders documented shapes', () => {
    expect(gridRegisteredChartTypes()).toContain('radar');
    expect(
      gridRenderChartType('radar', { axes: [1, 2], values: [3, 4] }).output,
    ).toBe('radar 2');
  });
  it('unsupported shapes give a message', () => {
    expect(gridRenderChartType('radar', { values: [1] }).message).toBe(
      'radar needs axes',
    );
    expect(gridRenderChartType('nope', {}).message).toContain('not registered');
  });
});
