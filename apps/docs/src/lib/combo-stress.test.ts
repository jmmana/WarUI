import { expect, it } from 'vitest';
import '@warlockcode/warui';
import { runStress } from './combo-stress.js';
import { cities } from './combo-data.js';

it('COMB-A11-F19 the stress run mounts and destroys boxes and reports the survivors', async () => {
  const progress: number[] = [];
  const result = await runStress(
    document,
    cities(500),
    20,
    () => true,
    (n) => progress.push(n),
  );
  expect(result.iterations).toBe(20);
  expect(progress).toEqual([10, 20]);
  expect(result.live).toBeLessThanOrEqual(20);
});

it('COMB-A11-F19 stops when the example is gone', async () => {
  const result = await runStress(
    document,
    cities(10),
    50,
    () => false,
    () => undefined,
  );
  expect(result.iterations).toBe(0);
});
