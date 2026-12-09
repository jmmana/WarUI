import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A05-F09',
  title: 'Range Separator & Bidirectional Text',
  description: 'The separator is configurable and the range is bidi-isolated.',
  expected:
    'In right-to-left mode the range numbers stay in start-to-end order.',
  attributes: [
    ['total-items', '1234567'],
    ['show-info', true],
    ['page', '3'],
    ['range-separator', ' to '],
  ],
  setup({ element, button }) {
    button('Toggle direction', () => {
      element.dir = element.dir === 'rtl' ? 'ltr' : 'rtl';
    });
  },
});
