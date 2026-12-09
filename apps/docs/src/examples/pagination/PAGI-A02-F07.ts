import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A02-F07',
  title: 'Show or Hide Disabled Edge Controls',
  description:
    'Edge controls that cannot be used are removed instead of disabled.',
  expected:
    'On page 1 there is no First or Previous; they appear after moving.',
  attributes: [
    ['total-pages', '20'],
    ['hide-disabled-edges', true],
    ['show-first-button', true],
    ['show-last-button', true],
  ],
});
