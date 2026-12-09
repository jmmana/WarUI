import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A05-F19',
  title: 'Responsive Condensation',
  description: 'Under condense-below pixels the summary is shortened.',
  expected: 'In the narrow width the summary reads "1 / 10".',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['condense-below', '400'],
  ],
  setup({ element, button }) {
    button('Narrow', () => {
      element.style.maxInlineSize = '20rem';
    });
    button('Wide', () => {
      element.style.maxInlineSize = '';
    });
  },
});
