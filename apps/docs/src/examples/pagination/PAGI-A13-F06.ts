import { paginationFeature } from '../../lib/pagination-feature-example.js';

/** Each case is `[page, count, siblings, boundary]` and the expected tokens. */
const cases: [number, number, number, number, string][] = [
  [1, 10, 1, 1, '1 2 3 4 5 … 10'],
  [10, 20, 1, 1, '1 … 9 10 11 … 20'],
  [20, 20, 1, 1, '1 … 16 17 18 19 20'],
  [5, 5, 1, 1, '1 2 3 4 5'],
  [10, 20, 0, 1, '1 … 10 … 20'],
  [10, 20, 2, 2, '1 2 … 8 9 10 11 12 … 19 20'],
];

export default paginationFeature({
  id: 'PAGI-A13-F06',
  title: 'Truncation unit-test coverage explorer',
  description:
    'Runs table-driven cases of the truncation algorithm against paginationRange and reports each as pass or fail.',
  expected:
    'Every case lists its input, the expected tokens and the produced tokens; all pass.',
  attributes: [['total-pages', '20']],
  setup({ log, button }) {
    button('Run truncation cases', () =>
      import('@warlockcode/warui').then(({ paginationRange }) => {
        let passed = 0;
        for (const [page, count, siblings, boundary, expected] of cases) {
          const actual = paginationRange(page, count, siblings, boundary)
            .map((item) => item.page ?? '…')
            .join(' ');
          const ok = actual === expected;
          if (ok) passed++;
          log(
            `${ok ? 'pass' : 'FAIL'} page ${page}/${count} s${siblings} b${boundary}: ${actual}${ok ? '' : ` (expected ${expected})`}`,
          );
        }
        log(`${passed} of ${cases.length} cases pass`);
      }),
    );
  },
});
