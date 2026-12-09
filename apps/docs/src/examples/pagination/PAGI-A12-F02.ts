import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A12-F02',
  title: 'Sanitising NaN, negative and non-numeric inputs',
  description: 'Invalid numbers fall back to safe values.',
  expected: 'NaN and negatives never break the pager.',
  attributes: [['total-items', '95']],
  events: ['war-config-warning'],
  setup({ element, log, button }) {
    for (const [name, value] of [
      ['page', NaN],
      ['page', -4],
      ['pageSize', 0],
      ['totalItems', -5],
      ['totalItems', 95],
    ] as const)
      button(`${name}=${value}`, () => {
        element[name] = value;
        void element.updateComplete.then(() =>
          log(`page ${element.page} of ${element.pageCount}`),
        );
      });
  },
});
