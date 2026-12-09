import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A06-F15',
  title: 'Total-count changes and automatic page clamping',
  description: 'A shrinking total clamps the page, or resets it.',
  expected: 'From page 10, 35 items give page 4; with reset, page 1.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['page', '10'],
    ['clamp-policy', 'clamp-and-emit'],
  ],
  events: ['war-page-corrected'],
  setup({ element, button }) {
    for (const total of [35, 95])
      button(`${total} items`, () => {
        element.totalItems = total;
      });
    for (const mode of ['clamp', 'reset'])
      button(mode, () => {
        element.onTotalChange = mode;
      });
  },
});
