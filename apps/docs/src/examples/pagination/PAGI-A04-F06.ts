import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A04-F06',
  title: 'Page-size change strategy: reset vs preserve first visible item',
  description:
    'Choose between resetting, keeping the first item visible, or keeping the page.',
  expected:
    'From page 4, size 20 gives page 2 when preserving, 1 when resetting.',
  attributes: [
    ['total-items', '95'],
    ['show-page-size-selector', true],
    ['page', '4'],
  ],
  events: ['war-page-size-change'],
  setup({ element, log, button }) {
    for (const strategy of ['preserve-first', 'reset', 'keep-page'])
      button(strategy, () => {
        element.pageSizeStrategy = strategy;
        log(`strategy=${strategy}`);
      });
  },
});
