import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A10-F16',
  title: 'RTL and Logical-Property Theming',
  description: 'Logical properties let one theme serve both directions.',
  expected: 'Toggle direction: spacing and order mirror.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['dir', 'rtl'],
  ],
  setup({ element, button }) {
    for (const value of ['ltr', 'rtl'])
      button(value || 'default', () => {
        element.dir = value;
      });
  },
});
