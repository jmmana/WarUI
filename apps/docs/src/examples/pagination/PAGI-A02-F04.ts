import { paginationDemo } from '../../lib/pagination-example.js';

export default paginationDemo(
  'PAGI-A02-F04',
  'Ellipsis placement',
  'An ellipsis never hides fewer than ellipsis-min-gap pages.',
  'Page 4 shows 1 2 3 4 5; with a gap of 1, single pages may collapse.',
  [
    [
      ['total-pages', '12'],
      ['page', '4'],
    ],
    [
      ['total-pages', '12'],
      ['page', '4'],
      ['ellipsis-min-gap', '1'],
    ],
  ],
);
