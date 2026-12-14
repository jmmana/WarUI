import { describe, expect, it } from 'vitest';
import {
  GridCheckpointTracker,
  gridActiveCheckpoint,
} from './sticky-checkpoints.js';

const rows = [
  { id: 'A', top: 0, isCheckpoint: true },
  { id: 'a1', top: 30, isCheckpoint: false },
  { id: 'B', top: 300, isCheckpoint: true },
  { id: 'C', top: 600, isCheckpoint: true },
];
describe('sticky checkpoints', () => {
  it('current stays until the successor reaches the band', () => {
    expect(gridActiveCheckpoint(rows, 250)).toBe('A');
    expect(gridActiveCheckpoint(rows, 300)).toBe('B');
    expect(gridActiveCheckpoint(rows, 280, 30)).toBe('B');
  });
  it('removing the active selects the nearest preceding marker', () => {
    const seen: (string | undefined)[] = [];
    const t = new GridCheckpointTracker((i) => seen.push(i));
    t.update(rows, 650);
    const left = t.removeActive(rows);
    expect(t.active).toBe('B');
    expect(left.map((r) => r.id)).toEqual(['A', 'a1', 'B']);
    expect(seen).toEqual(['C', 'B']);
  });
});
