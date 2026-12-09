import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A05-F16',
  title: 'Filtered vs. Unfiltered Totals',
  description: 'Filtered and unfiltered totals are both shown.',
  expected: 'The note disappears when the filter is cleared.',
  attributes: [
    ['total-items', '42'],
    ['unfiltered-total-items', '95'],
    ['show-info', true],
  ],
  setup({ element, button }) {
    button('Clear filter', () => {
      element.totalItems = 95;
    });
  },
});
