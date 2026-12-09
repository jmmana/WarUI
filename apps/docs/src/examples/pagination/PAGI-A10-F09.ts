import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A10-F09',
  title: 'Visual Variants',
  description: 'Visual variants: outlined, filled, text, soft and joined.',
  expected: 'Each button changes the look.',
  attributes: [['total-items', '95']],
  setup({ element, button }) {
    for (const value of [
      'default',
      'outlined',
      'filled',
      'text',
      'soft',
      'joined',
    ])
      button(value || 'default', () => {
        element.appearance = value;
      });
  },
});
