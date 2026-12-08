import { paginationDemo } from '../../lib/pagination-example.js';

export default paginationDemo(
  'PAGI-A01-F06',
  'Clamping out-of-range pages',
  'Requested pages are normalized to the valid range.',
  'Page 50 shows 12 and reports the correction; page -3 shows 1.',
  [
    [
      ['total-items', '120'],
      ['page', '50'],
      ['clamp-policy', 'clamp-and-emit'],
    ],
    [
      ['total-items', '120'],
      ['page', '-3'],
    ],
  ],
);
