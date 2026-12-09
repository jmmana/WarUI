import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A09-F11',
  title: 'RTL mirroring of directional icons',
  description: 'Directional arrows mirror in right-to-left.',
  expected: 'Previous points right.',
  attributes: [
    ['total-items', '95'],
    ['show-first-button', true],
    ['show-last-button', true],
    ['dir', 'rtl'],
  ],
  setup({ element, button }) {
    for (const value of ['ltr', 'rtl'])
      button(value || 'default', () => {
        element.dir = value;
      });
  },
});
