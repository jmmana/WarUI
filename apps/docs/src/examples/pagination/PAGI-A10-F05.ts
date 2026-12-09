import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A10-F05',
  title: 'Density Levels',
  description: 'Three densities: compact, comfortable and spacious.',
  expected: 'Item size and gap change.',
  attributes: [['total-items', '95']],
  setup({ element, button }) {
    for (const value of ['compact', 'comfortable', 'spacious'])
      button(value || 'default', () => {
        element.density = value;
      });
  },
});
