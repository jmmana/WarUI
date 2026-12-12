import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationTranslateConfig (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A13-F19',
  'Config translator',
  'Translates offset/limit to page config and lists unmapped props.',
  'page = floor(offset/limit)+1.',
  [[['total-items', '95']]],
);
