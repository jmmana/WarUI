import { paginationDemo } from '../../lib/pagination-example.js';

// Helper under test: warPaginationSlice (see pagination-extras.ts)
export default paginationDemo(
  'PAGI-A11-F20',
  'Typed slicing',
  'A generic slice helper keeps the item type.',
  'Out-of-range pages clamp.',
  [[['total-items', '95']]],
);
