import { expect, test } from 'vitest';
import { rangeRuns21 } from './daterange-demos-21.js';

test('every A22 demo runs real code', () => {
  expect(Object.keys(rangeRuns21)).toHaveLength(25);
  for (const run of Object.values(rangeRuns21)) expect(run()).toBeDefined();
});
test('A22 results', () => {
  expect(rangeRuns21['DATE-A22-F01']!()).toMatchObject({
    value: { start: '2024-03-12', end: '2024-03-18' },
  });
  expect(rangeRuns21['DATE-A22-F11']!()).toMatchObject({
    value: { start: '2024-03-01' },
  });
  expect(rangeRuns21['DATE-A22-F16']!()).toEqual([
    'before-min',
    'disabled-inside',
    'too-long',
    'ok',
  ]);
  expect(rangeRuns21['DATE-A22-F18']!()).toEqual({
    start: '2024-03-11',
    end: '2024-03-17',
  });
  expect(rangeRuns21['DATE-A22-F12']!()).toEqual(['user', 'own', 'user']);
});
