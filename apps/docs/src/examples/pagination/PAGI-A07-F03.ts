import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationRangeLabel (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A07-F03',
  'Footer range label',
  'A formatter builds the range text, compact is forced under 320px.',
  'The range label shows start-end of total as plain text.',
  [[['total-items', '95']]],
);
