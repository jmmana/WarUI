import { expect, it } from 'vitest';
import { getScopeItems, type Host } from './exportdata-csv.js';
import { createScopeSteps } from './exportsort.js';
import { handleSteps } from './exportsteps.js';
import './exports.js';

const names = ['émile', 'Emile', 'zoe', 'Ana', 'ana', undefined, 'Öz', 'oz'];
const data = Array.from({ length: 5321 }, (_, id) => ({
  id,
  name: names[(id * 7) % names.length],
  pay: id % 13 === 0 ? null : (id * 31) % 17,
}));

it.each([
  [[{ field: 'name', direction: 'asc' as const }]],
  [[{ field: 'pay', direction: 'desc' as const }, { field: 'name', direction: 'asc' as const }]],
])('sorts in steps into the same order as in one go (%j)', (sortDescriptors) => {
  const host = Object.assign(document.createElement('war-data-view'), {
    data,
    keyField: 'id',
    sortDescriptors,
  }) as unknown as Host;
  const atOnce = getScopeItems(host, 'all');
  expect(atOnce[0]).not.toBe(data[0]);
  const steps = createScopeSteps(host, 'all');
  let pauses = 0;
  let step = steps.next();
  for (; !step.done; step = steps.next()) pauses++;
  expect(pauses).toBeGreaterThan(20);
  expect(step.value.map((row) => row['id'])).toEqual(atOnce.map((row) => row['id']));
  expect(handleSteps(createScopeSteps(host, 'all', true))).toEqual(data);
});
