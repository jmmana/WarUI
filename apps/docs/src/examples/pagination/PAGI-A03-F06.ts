import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A03-F06',
  title:
    'Shapes and Appearances (rounded, pill, square, outlined, text, filled)',
  description: 'Shapes and appearances combine freely.',
  expected: 'Try pill with filled, or square with text.',
  attributes: [['total-items', '95']],
  setup({ element, button }) {
    for (const value of ['rounded', 'pill', 'square'])
      button(String(value), () => {
        element.shape = value;
      });
    for (const value of ['default', 'outlined', 'text', 'filled'])
      button(String(value), () => {
        element.appearance = value;
      });
  },
});
