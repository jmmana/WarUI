import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A02-F11',
  title: 'Compact Modes: Edge Controls Only and Page Summary',
  description:
    'Compact modes show only edge controls, optionally with a page summary.',
  expected: 'simple shows arrows; compact adds "Page 1 of 20".',
  attributes: [
    ['total-pages', '20'],
    ['variant', 'simple'],
  ],
  setup({ element, button }) {
    for (const value of ['simple', 'compact', 'numeric'])
      button(String(value), () => {
        element.variant = value;
      });
  },
});
