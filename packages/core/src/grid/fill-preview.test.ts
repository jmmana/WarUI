import { describe, expect, it } from 'vitest';
import { createFillPreview } from './fill-preview.js';
import {
  createSeriesDetectorRegistry,
  fiscalQuarterDetector,
} from './series-detectors.js';

describe('fill preview', () => {
  it('shows the values the commit will write', () => {
    const p = createFillPreview({ seed: [1, 2] });
    expect(p.update(3)).toEqual([3, 4, 5]);
    expect(p.commit()).toEqual([3, 4, 5]);
    expect(p.active).toBe(false);
  });
  it('cancels with no values and on a drag back to the source', () => {
    const p = createFillPreview({ seed: [1, 2] });
    p.update(2);
    p.cancel();
    expect(p.commit()).toEqual([]);
    const q = createFillPreview({ seed: [1, 2] });
    q.update(2);
    expect(q.update(0)).toEqual([]);
    expect(q.commit()).toEqual([]);
  });
  it('follows the mode and custom detectors', () => {
    const p = createFillPreview({ seed: [1, 2] });
    p.update(2);
    p.setMode('copy');
    expect(p.commit()).toEqual([1, 2]);
    const detectors = createSeriesDetectorRegistry();
    detectors.register(fiscalQuarterDetector);
    expect(
      createFillPreview({ seed: ['FY24-Q4'], detectors }).update(1),
    ).toEqual(['FY25-Q1']);
  });
});
