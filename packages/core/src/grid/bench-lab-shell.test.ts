import { describe, expect, it } from 'vitest';
import { benchRunsForSummary, runBenchScenario } from './bench-lab-shell.js';

describe('runBenchScenario', () => {
  it('produces N rows and destroys every container', async () => {
    const destroyed: number[] = [];
    const run = await runBenchScenario('s', 3, () => undefined, {
      onDestroy: (c) => destroyed.push(c.id),
    });
    expect(run.rows).toHaveLength(3);
    expect(destroyed).toEqual([0, 1, 2]);
  });
  it('labels aborted runs incomplete and excludes them', async () => {
    let n = 0;
    const run = await runBenchScenario(
      's',
      5,
      () => {
        n++;
      },
      { aborted: () => n >= 2 },
    );
    expect(run.status).toBe('incomplete');
    expect(benchRunsForSummary([run])).toEqual([]);
  });
});
