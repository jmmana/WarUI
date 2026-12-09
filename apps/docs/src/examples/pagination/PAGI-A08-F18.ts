import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A08-F18',
  title: 'Accessible page-size selector and jump-to-page input',
  description: 'The selector and jumper have visible labels and linked errors.',
  expected:
    'Type 99 and press Enter: the error is announced and tied to the field.',
  attributes: [
    ['total-items', '95'],
    ['show-page-size-selector', true],
    ['show-quick-jumper', true],
    ['jumper-out-of-range', 'reject'],
  ],
  events: ['war-jump-error'],
});
