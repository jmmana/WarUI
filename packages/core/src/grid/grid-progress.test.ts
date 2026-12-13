import { describe, expect, it } from 'vitest';
import { createGridProgress } from './grid-progress.js';

describe('GRID-A22-F29 toolbar progress', () => {
  it('combines determinate tasks, supports indeterminate ones and hides when all finish', () => {
    const events: (number | null)[] = [];
    const p = createGridProgress({
      onProgressChange: (s) => events.push(s.value),
    });
    const a = p.start({ label: 'Export', total: 100 });
    const b = p.start({ label: 'Sync', total: 100 });
    const c = p.start({ label: 'Wait' });
    a.update(100);
    b.update(50);
    expect(p.state()).toMatchObject({
      value: 0.75,
      count: 3,
      label: 'Wait',
      active: true,
    });
    a.done();
    b.cancel();
    expect(p.state().value).toBeNull();
    c.done();
    expect(p.state().active).toBe(false);
    expect(events.at(-1)).toBeNull();
  });
  it('avoids flicker for very fast tasks and warns about stuck ones', () => {
    const warnings: string[] = [];
    const p = createGridProgress({
      minDuration: 150,
      stuckAfter: 1000,
      onWarn: (m) => warnings.push(m),
    });
    const quick = p.start({ label: 'Quick' });
    p.tick(50);
    expect(p.bar()).toBe(false);
    quick.done();
    p.start({ label: 'Slow' });
    p.tick(200);
    expect(p.bar()).toBe(true);
    p.tick(1000);
    expect(warnings).toHaveLength(1);
  });
});
