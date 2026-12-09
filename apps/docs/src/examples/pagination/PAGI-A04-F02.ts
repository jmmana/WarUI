import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A04-F02',
  title: 'Configurable page-size options',
  description: 'Options come from page-size-options and respect max-page-size.',
  expected: '500 is left out; the current size 10 is always offered.',
  attributes: [
    ['total-items', '95'],
    ['show-page-size-selector', true],
    ['page-size-options', '5,25,50,500'],
    ['max-page-size', '100'],
  ],
  events: ['war-page-size-change'],
});
