import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A05-F04',
  title: 'Template String with Tokens',
  description: 'A template string places the tokens anywhere.',
  expected: 'The tokens are replaced with the current values.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    [
      'info-template',
      'Rows {start} to {end} of {total} (page {page}/{pageCount})',
    ],
  ],
});
