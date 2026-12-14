import { describe, expect, it } from 'vitest';
import {
  gridMeasurementSignature,
  gridRestoreViewport,
  gridTakeViewportSnapshot,
} from './viewport-snapshot.js';

const sig = gridMeasurementSignature(800, 'inter', 'compact');
const snap = gridTakeViewportSnapshot('r5', 12, sig, { r5: 64 });
const keys = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'];
describe('viewport snapshot', () => {
  it('restores the keyed offset and heights at the same width', () => {
    expect(gridRestoreViewport(snap, sig, keys, keys)).toEqual({
      anchorKey: 'r5',
      anchorDelta: 12,
      heights: { r5: 64 },
    });
  });
  it('invalidates incompatible heights when the width changes', () => {
    const r = gridRestoreViewport(
      snap,
      gridMeasurementSignature(600, 'inter', 'compact'),
      keys,
      keys,
    );
    expect(r.heights).toEqual({});
    expect(r.anchorKey).toBe('r5');
  });
  it('falls back to the nearest surviving anchor', () => {
    expect(
      gridRestoreViewport(snap, sig, ['r1', 'r2', 'r3', 'r6'], keys).anchorKey,
    ).toBe('r6');
    expect(
      gridRestoreViewport(snap, sig, ['r1', 'r2', 'r3', 'r4'], keys).anchorKey,
    ).toBe('r4');
  });
});
