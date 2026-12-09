import { paginationDemo } from '../../lib/pagination-example.js';

export default paginationDemo(
  'PAGI-A02-F02',
  'Sibling count',
  'Pages shown on each side of the current page.',
  'Compare 0 and 2 siblings around page 10.',
  [
    [
      ['total-pages', '20'],
      ['page', '10'],
      ['sibling-count', '0'],
    ],
    [
      ['total-pages', '20'],
      ['page', '10'],
      ['sibling-count', '2'],
    ],
  ],
);
