import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationUnlayeredRules (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A10-F19',
  'Unlayered CSS rule check',
  'Finds style rules outside any @layer block.',
  'Layered CSS reports no unlayered rules.',
  [[['total-items', '95']]],
);
