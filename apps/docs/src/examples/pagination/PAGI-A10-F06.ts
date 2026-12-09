import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A10-F06',
  title: 'Typography Tokens',
  description: 'Typography tokens set family, size and weights.',
  expected: 'Serif, larger numbers with a bold current page.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  setup({ element }) {
    element.style.setProperty('--war-pagination-font-family', 'Georgia, serif');
    element.style.setProperty('--war-pagination-font-size', '1.2rem');
    element.style.setProperty('--war-pagination-font-weight', '300');
    element.style.setProperty('--war-pagination-current-font-weight', '800');
  },
});
