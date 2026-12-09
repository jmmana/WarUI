import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A03-F05',
  title: 'Size Scale (xs / sm / md / lg)',
  description: 'Four sizes: xs, sm, md and lg.',
  expected: 'Each button changes the size.',
  attributes: [['total-items', '95']],
  setup({ element, button }) {
    for (const value of ['xs', 'sm', 'md', 'lg'])
      button(String(value), () => {
        element.size = value;
      });
  },
});
