import { describe, expect, it } from 'vitest';
import { collectColumnExamples } from './ai-column-examples.js';

const rows = [
  { a: 1, b: 'x' },
  { a: 2, b: 'y' },
  { a: 2, b: 'z' },
  { a: 3, b: 'w' },
];
describe('collectColumnExamples', () => {
  it('samples unique values up to size', () => {
    expect(
      collectColumnExamples([{ field: 'a', aiExamples: 'sample' }], rows, 2),
    ).toEqual({ a: [1, 2] });
  });
  it('skips sensitive and unconfigured columns', () => {
    const r = collectColumnExamples(
      [
        { field: 'a', sensitive: true, aiExamples: 'sample' },
        { field: 'b' },
        { field: 'c', aiExamples: ['k'] },
      ],
      rows,
    );
    expect(r).toEqual({ c: ['k'] });
  });
});
