import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A11-F02',
  title: 'Page item model with ellipsis, siblings and boundaries',
  description:
    'paginationRange returns pages and ellipses for any sibling and boundary count.',
  expected: 'Each button prints another model.',
  attributes: [['total-pages', '20']],
  setup({ log, button }) {
    for (const [siblings, boundary] of [
      [0, 1],
      [1, 1],
      [2, 2],
    ] as const)
      button(
        `siblings ${siblings}, boundary ${boundary}`,
        () =>
          void import('@warlockcode/warui').then(({ paginationRange }) =>
            log(
              paginationRange(10, 20, siblings, boundary)
                .map((item) => item.page ?? '…')
                .join(' '),
            ),
          ),
      );
  },
});
