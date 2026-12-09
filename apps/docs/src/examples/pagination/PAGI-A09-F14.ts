import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A09-F14',
  title: 'Bidi-safe range and interpolated text',
  description: 'The range is wrapped in Unicode isolates.',
  expected: 'The numbers keep their order inside RTL text.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['dir', 'rtl'],
    ['lang', 'ar'],
  ],
});
