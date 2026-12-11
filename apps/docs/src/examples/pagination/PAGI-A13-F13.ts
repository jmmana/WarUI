import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: createWarPaginationHarness (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A13-F13',
  'Test harness',
  'A harness settles rendering before resolving.',
  'goTo and next update the current page.',
  [[['total-items', '95']]],
);
