import { paginationDemo } from '../../lib/pagination-example.js';

export default paginationDemo(
  'PAGI-A02-F03',
  'Boundary count',
  'Pages pinned at the start and end.',
  'Two pinned pages on each side, then none.',
  [
    [
      ['total-pages', '30'],
      ['page', '15'],
      ['boundary-count', '2'],
    ],
    [
      ['total-pages', '30'],
      ['page', '15'],
      ['boundary-count', '0'],
    ],
  ],
);
