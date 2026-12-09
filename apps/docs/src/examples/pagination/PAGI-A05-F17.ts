import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A05-F17',
  title: 'Selection Count Integration',
  description: 'The host passes its selection count into the summary.',
  expected: 'Each click adds a selected item to the text.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  setup({ element, button }) {
    button('Select one more', () => {
      element.selectedCount += 1;
    });
    button('Clear selection', () => {
      element.selectedCount = 0;
    });
  },
});
