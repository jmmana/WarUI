import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A10-F08',
  title: 'State Styling Tokens',
  description: 'Tokens style hover, current, disabled and focus.',
  expected: 'Hover and Tab to see each state.',
  attributes: [['total-items', '95']],
  setup({ element }) {
    element.style.setProperty('--war-pagination-item-hover-bg', '#ffe9a8');
    element.style.setProperty('--war-pagination-current-bg', '#4b2e83');
    element.style.setProperty('--war-pagination-current-text', '#ffffff');
    element.style.setProperty('--war-pagination-disabled-opacity', '0.4');
    element.style.setProperty('--war-pagination-focus-ring-width', '4px');
    element.style.setProperty('--war-pagination-focus-ring-color', '#c2410c');
  },
});
