import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A05-F05',
  title: 'Item Noun & Pluralization',
  description: 'The item noun follows the plural rules of the locale.',
  expected: 'The summary says "11 invoices", and "1 invoice" for one item.',
  attributes: [
    ['total-items', '11'],
    ['show-info', true],
    ['item-label', 'invoice'],
    ['item-label-plural', 'invoices'],
    ['info-preset', 'total'],
  ],
  setup({ element, button }) {
    for (const total of [1, 11])
      button(`${total} total`, () => {
        element.totalItems = total;
      });
  },
});
