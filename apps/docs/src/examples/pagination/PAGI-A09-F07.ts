import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A09-F07',
  title: 'Non-Latin numbering systems',
  description: 'numbering-system writes numbers in other digit sets.',
  expected: 'Pages and summary use the chosen digits.',
  attributes: [
    ['total-items', '12345'],
    ['show-info', true],
  ],
  setup({ element, button }) {
    for (const value of ['arab', 'deva', 'thai', 'latn'])
      button(value || 'default', () => {
        element.numberingSystem = value;
      });
  },
});
