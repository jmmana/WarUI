import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A13-F07',
  title: 'Property-Based Invariant Testing of Truncation',
  description:
    'Random inputs are checked against invariants of the truncation.',
  expected: 'All cases pass: current page present, ascending, in range.',
  attributes: [['total-pages', '20']],
  setup({ log, button }) {
    button(
      'Check 2000 random cases',
      () =>
        void import('@warlockcode/warui').then(({ paginationRange }) => {
          const random = (max: number) => Math.floor(Math.random() * max);
          let failures = 0;
          for (let i = 0; i < 2000; i++) {
            const count = 1 + random(200);
            const page = 1 + random(count);
            const pages = paginationRange(page, count, random(3), random(3))
              .map((item) => item.page)
              .filter((n): n is number => n !== undefined);
            const ordered = pages.every((n, at) => !at || n > pages[at - 1]!);
            if (!pages.includes(page) || !ordered || pages.at(-1)! > count)
              failures++;
          }
          log(`2000 cases, ${failures} failures`);
        }),
    );
  },
});
