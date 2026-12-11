import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationGroupPageCount (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A07-F13',
  'Row grouping page counts',
  'Page counts depend on the grouping mode.',
  'Each mode yields its own page count.',
  [[['total-items', '95']]],
);
