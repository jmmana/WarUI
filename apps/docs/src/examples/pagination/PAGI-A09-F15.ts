import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A09-F15',
  title: 'Mixed direction: script and numbering independence',
  description: 'Language, direction and digits are independent settings.',
  expected: 'Combine them freely.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['dir', 'ltr'],
    ['lang', 'ar'],
    ['numbering-system', 'latn'],
  ],
  setup({ element, button }) {
    for (const value of ['ltr', 'rtl'])
      button(value || 'default', () => {
        element.dir = value;
      });
    for (const value of ['latn', 'arab'])
      button(value || 'default', () => {
        element.numberingSystem = value;
      });
  },
});
