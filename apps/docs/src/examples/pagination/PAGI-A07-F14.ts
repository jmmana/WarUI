import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationRootPageCount (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A07-F14',
  'Tree data root paging',
  'Root paging ignores expansion; expansion is keyed by node id.',
  'Page count equals ceil(rootTotal / pageSize).',
  [[['total-items', '95']]],
);
