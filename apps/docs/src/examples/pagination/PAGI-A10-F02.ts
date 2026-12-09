import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A10-F02',
  title: 'Colour Token Overrides',
  description:
    'Component colour tokens override accent, surface, text and border.',
  expected: 'The pager uses the custom palette.',
  attributes: [['total-items', '95']],
  setup({ element }) {
    element.style.setProperty('--war-pagination-accent', '#0b6e4f');
    element.style.setProperty('--war-pagination-accent-contrast', '#ffffff');
    element.style.setProperty('--war-pagination-surface', '#eefaf5');
    element.style.setProperty('--war-pagination-text', '#0b3d2e');
    element.style.setProperty('--war-pagination-border', '#0b6e4f');
  },
});
