import { expect, it } from 'vitest';
import {
  labels,
  runBenchmark,
  seeded,
  summarize,
  toCsv,
  toJson,
} from './combo-bench.js';

it('COMB-A11-F20 the same seed gives the same data and the output exports to JSON and CSV', () => {
  expect(labels(50, 7)).toEqual(labels(50, 7));
  expect(labels(50, 7)).not.toEqual(labels(50, 8));
  expect(seeded(1)()).toBe(seeded(1)());
  const rows = runBenchmark(['open-100k', 'type-300k'], 2, 42, 0.01);
  expect(rows).toHaveLength(4);
  expect(rows.every((r) => r.seed === 42 && r.ms >= 0)).toBe(true);
  expect(toCsv(rows).split('\n')).toHaveLength(5);
  expect(JSON.parse(toJson(rows))).toHaveLength(4);
  expect(Object.keys(summarize(rows))).toEqual(['open-100k', 'type-300k']);
});
