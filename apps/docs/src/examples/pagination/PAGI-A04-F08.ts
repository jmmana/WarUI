import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A04-F08',
  title: 'Basic go-to-page quick jumper',
  description: 'A go-to-page field.',
  expected: 'Type 37 and press Enter to open page 37.',
  attributes: [
    ['total-items', '500'],
    ['show-quick-jumper', true],
  ],
  events: ['war-jump', 'war-page-change'],
});
