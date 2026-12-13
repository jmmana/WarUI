import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationBaselineMatrix (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A13-F14',
  'Baseline matrix',
  'Cartesian product of baseline axes.',
  'Every combination is listed.',
  [[['total-items', '95']]],
);
