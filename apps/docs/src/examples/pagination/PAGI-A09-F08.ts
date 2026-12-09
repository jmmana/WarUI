import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A09-F08',
  title: 'Localised page-size selector',
  description: 'The selector label, options and All are localized.',
  expected: 'It reads "Filas por página" and "Todas".',
  attributes: [
    ['total-items', '95'],
    ['show-page-size-selector', true],
    ['show-all-option', true],
    ['lang', 'es'],
  ],
});
