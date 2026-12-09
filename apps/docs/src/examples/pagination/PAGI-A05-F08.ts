import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A05-F08',
  title: 'Locale-Aware Number Formatting',
  description: 'Numbers are formatted for the element language.',
  expected: 'Switching language changes the digit grouping.',
  attributes: [
    ['total-items', '1234567'],
    ['show-info', true],
    ['page', '1000'],
  ],
  setup({ element, button }) {
    for (const lang of ['en', 'de', 'es', 'hi-IN'])
      button(lang, () => {
        element.lang = lang;
      });
  },
});
