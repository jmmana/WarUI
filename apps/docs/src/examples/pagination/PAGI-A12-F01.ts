import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A12-F01',
  title: 'Constant-time page item computation',
  description:
    'Only visible items are computed, so the page count does not matter.',
  expected: 'Both timings are tiny and similar.',
  attributes: [['total-pages', '1000000000']],
  setup({ log, button }) {
    button(
      'Time 10,000 computations',
      () =>
        void import('@warlockcode/warui').then(({ paginationRange }) => {
          for (const count of [100, 1_000_000_000]) {
            const start = performance.now();
            for (let i = 0; i < 10_000; i++) paginationRange(50, count);
            log(`${count} pages: ${(performance.now() - start).toFixed(1)} ms`);
          }
        }),
    );
  },
});
