import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationApiDrift (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A13-F04',
  'API drift check',
  'Compares documented props with the real ones.',
  'Missing and extra rows are reported.',
  [[['total-items', '95']]],
);
