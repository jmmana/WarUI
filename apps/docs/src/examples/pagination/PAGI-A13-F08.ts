import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A13-F08',
  title: 'Dev-Mode Warnings Console',
  description:
    'Contradictory configuration raises war-config-warning and a dev console warning.',
  expected: 'Each button triggers one warning.',
  attributes: [['total-items', '95']],
  events: ['war-config-warning'],
  setup({ element, button }) {
    button('Set both totals', () => {
      element.totalPages = 4;
    });
    button('Negative total', () => {
      element.totalPages = undefined;
      element.totalItems = -1;
    });
    button('Fractional pages', () => {
      element.totalItems = undefined;
      element.totalPages = 2.5;
    });
  },
});
