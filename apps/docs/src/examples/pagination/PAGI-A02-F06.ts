import { paginationDemo } from '../../lib/pagination-example.js';

export default paginationDemo(
  'PAGI-A02-F06',
  'First and last controls',
  'Jump to either end.',
  'The double arrows go to page 1 and page 5000.',
  [
    [
      ['total-pages', '5000'],
      ['page', '2500'],
      ['boundary-count', '0'],
      ['show-first-button', true],
      ['show-last-button', true],
    ],
  ],
);
