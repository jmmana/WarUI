import { describe, expect, it } from 'vitest';
import {
  createSeriesDetectorRegistry,
  fiscalQuarterDetector,
} from './series-detectors.js';

describe('series detectors', () => {
  it('rolls fiscal quarters over the year', () => {
    const reg = createSeriesDetectorRegistry();
    reg.register(fiscalQuarterDetector);
    expect(reg.fill(['FY24-Q3'], 3)).toEqual(['FY24-Q4', 'FY25-Q1', 'FY25-Q2']);
  });
  it('falls back to the built-in series without a detector', () => {
    expect(createSeriesDetectorRegistry().fill(['FY24-Q3'], 2)).toEqual([
      'FY24-Q4',
      'FY24-Q5',
    ]);
  });
  it('orders by priority and survives a throwing detector', () => {
    const reg = createSeriesDetectorRegistry();
    const low = {
      id: 'low',
      priority: 1,
      match: () => true,
      next: () => 'low',
    };
    const bad = {
      id: 'bad',
      priority: 5,
      match: () => {
        throw new Error('x');
      },
      next: () => 'bad',
    };
    const off = reg.register(low);
    reg.register(bad);
    expect(reg.detectors().map((d) => d.id)).toEqual(['bad', 'low']);
    expect(reg.fill(['a'], 1)).toEqual(['low']);
    off();
    expect(reg.find(['a'])).toBeUndefined();
  });
});
