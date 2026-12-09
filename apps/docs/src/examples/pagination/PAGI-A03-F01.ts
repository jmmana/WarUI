import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A03-F01',
  title: 'Full Numeric Pager (Default Variant)',
  description: 'The default variant: numbered pages with previous and next.',
  expected: 'Pages are numbered and truncated.',
  attributes: [['total-items', '95']],
});
