import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A01-F07',
  title: 'Page size change with position-preserving recalculation',
  description:
    'page-size-strategy decides where the pager lands after a size change.',
  expected:
    'From page 7 of 10, size 50 lands on page 2 with preserve-first, page 1 with reset.',
  attributes: [
    ['total-items', '500'],
    ['page', '7'],
    ['show-page-size-selector', true],
    ['page-size-options', '10,25,50,100'],
    ['page-size-strategy', 'preserve-first'],
    ['show-info', true],
  ],
  events: ['war-page-size-change'],
  setup({ element, log, button }) {
    for (const strategy of ['preserve-first', 'reset', 'keep-page'])
      button(`Try ${strategy}`, () => {
        element.pageSizeStrategy = strategy;
        element.setPageSize(10);
        element.goTo(7);
        element.setPageSize(50);
        log(`${strategy}: page 7 at size 10 -> size 50`);
      });
  },
});
