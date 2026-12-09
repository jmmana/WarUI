import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A03-F08',
  title: 'Dots / Stepper Variant',
  description: 'A dot per step, for short sequences.',
  expected: 'The current dot is filled; each has a spoken name.',
  attributes: [
    ['total-pages', '6'],
    ['variant', 'dots'],
  ],
});
