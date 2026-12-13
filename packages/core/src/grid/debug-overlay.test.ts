import { describe, expect, it } from 'vitest';
import { createGridDebugStats } from './debug-overlay.js';

describe('debug stats', () => {
  it('counts renders and ranks hot components', () => {
    const s = createGridDebugStats();
    ['row', 'row', 'cell'].forEach((c) => s.recordRender(c, 2));
    expect(s.getRenderStats()).toMatchObject({ total: 3, lastMs: 2 });
    expect(s.getRenderStats().hot[0]).toEqual({ id: 'row', count: 2 });
    s.reset();
    expect(s.getRenderStats().total).toBe(0);
  });
});
