import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A05-F10',
  title: 'Empty and Single-Item States',
  description: 'Empty and single-item datasets have their own wording.',
  expected: '0 reads "No results"; 1 reads "1 result".',
  attributes: [
    ['total-items', '0'],
    ['show-info', true],
    ['item-label', 'result'],
  ],
  setup({ element, button }) {
    for (const total of [0, 1, 25])
      button(`${total} total`, () => {
        element.totalItems = total;
      });
  },
});
