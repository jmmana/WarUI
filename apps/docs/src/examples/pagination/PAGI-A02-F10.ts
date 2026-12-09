import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A02-F10',
  title: 'Ellipsis Hidden-Pages Menu',
  description: 'Each ellipsis is a native menu of the hidden pages.',
  expected: 'Open an ellipsis and pick a page.',
  attributes: [
    ['total-pages', '20'],
    ['ellipsis-action', 'menu'],
  ],
});
