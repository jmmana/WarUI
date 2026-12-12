import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationNonDefaults (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A13-F03',
  'Non-default attributes',
  'Generated source omits default values.',
  'Only changed attributes are listed.',
  [[['total-items', '95']]],
);
