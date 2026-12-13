import { describe, expect, it } from 'vitest';
import { GridRenderGovernor } from './render-rate-cap.js';

describe('render governor', () => {
  it('offscreen grid schedules no paints', () => {
    const g = new GridRenderGovernor(30);
    g.setVisible(false, 0);
    for (let i = 1; i <= 50; i++) g.update(i, i * 5);
    expect(g.scheduled).toBe(0);
    expect(g.paints).toBe(0);
  });
  it('visible burst respects the cap', () => {
    const g = new GridRenderGovernor(10);
    for (let i = 1; i <= 100; i++) g.update(i, i * 5);
    expect(g.paints).toBeLessThanOrEqual(6);
  });
  it('shows the latest revision when shown again', () => {
    const g = new GridRenderGovernor(30);
    g.setVisible(false, 0);
    g.update(7, 10);
    g.setVisible(true, 500);
    expect(g.shownRevision).toBe(7);
  });
});
