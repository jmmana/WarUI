import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A09-F06',
  title: 'Locale numerals and digit grouping',
  description: 'Digits are grouped as the locale requires.',
  expected: 'Switch locale to compare grouping.',
  attributes: [
    ['total-items', '12345678'],
    ['show-info', true],
    ['page', '1000'],
  ],
  setup({ element, button }) {
    for (const value of ['en', 'de', 'fr', 'en-IN'])
      button(value || 'default', () => {
        element.lang = value;
      });
  },
});
