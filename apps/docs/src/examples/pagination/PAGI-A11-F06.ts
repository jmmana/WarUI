import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationGetItemProps (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A11-F06',
  'Accessible prop getters',
  'Headless root, item and status props.',
  'Only the current item has aria-current.',
  [[['total-items', '95']]],
);
