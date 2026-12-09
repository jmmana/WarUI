import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A03-F02',
  title: 'Simple Prev/Next Variant',
  description: 'Only Previous and Next.',
  expected: 'Each control carries an icon and a word.',
  attributes: [
    ['total-items', '95'],
    ['variant', 'simple'],
    ['edge-content', 'both'],
  ],
});
