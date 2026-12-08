import { paginationDemo } from '../../lib/pagination-example.js';

export default paginationDemo(
  'PAGI-A08-F02',
  'aria-current on the active page',
  'Only the current page carries aria-current.',
  'Move between pages; the highlight and aria-current follow.',
  [
    [
      ['total-pages', '5'],
      ['page', '3'],
      ['current-value', 'page'],
    ],
  ],
);
