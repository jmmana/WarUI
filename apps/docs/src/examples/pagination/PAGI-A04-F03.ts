import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A04-F03',
  title: "'All' rows option",
  description: 'An "All" option, hidden when the total is too large.',
  expected:
    'Choosing All shows one page; at 5,000 items the option disappears.',
  attributes: [
    ['total-items', '95'],
    ['show-page-size-selector', true],
    ['show-all-option', true],
    ['all-option-max-items', '200'],
  ],
  events: ['war-page-size-change'],
  setup({ element, button }) {
    button('5000 items', () => {
      element.totalItems = 5000;
    });
  },
});
