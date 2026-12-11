import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationAudit (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A13-F09',
  'Accessibility audit',
  'Checks the rendered nav for landmark name and single current item.',
  'The default pager reports no issues.',
  [[['total-items', '95']]],
);
