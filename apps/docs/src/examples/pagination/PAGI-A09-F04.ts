import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A09-F04',
  title: 'ICU-style pluralisation',
  description: 'One template per plural category, chosen by the locale rules.',
  expected: 'Polish shows a different noun for 1, 3 and 5.',
  attributes: [
    ['show-info', true],
    ['info-preset', 'total'],
    ['lang', 'pl'],
    ['total-items', '1'],
  ],
  setup({ element, button }) {
    element.messages = {
      paginationTotal: {
        one: '{total} plik',
        few: '{total} pliki',
        many: '{total} plików',
        other: '{total} pliku',
      },
    };
    for (const total of [1, 3, 5])
      button(String(total), () => {
        element.totalItems = total;
      });
  },
});
