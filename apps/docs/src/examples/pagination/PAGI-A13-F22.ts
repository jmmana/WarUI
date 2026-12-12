import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationNodeCount (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A13-F22',
  'Node count budget',
  'Rendered nodes do not depend on the page count.',
  '100 and 100000 pages render the same node count.',
  [[['total-items', '95']]],
);
