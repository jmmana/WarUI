import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A10-F07',
  title: 'Radius and Shape Tokens',
  description: 'shape and the radius token round the items.',
  expected: 'Pick a shape.',
  attributes: [['total-items', '95']],
  setup({ element, button }) {
    for (const value of ['rounded', 'pill', 'square'])
      button(value || 'default', () => {
        element.shape = value;
      });
  },
});
