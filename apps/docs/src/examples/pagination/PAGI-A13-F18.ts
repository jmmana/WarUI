import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationParity (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A13-F18',
  'Parity matrix',
  'Runs one contract over several adapters.',
  'Each adapter gets pass and fail counts.',
  [[['total-items', '95']]],
);
