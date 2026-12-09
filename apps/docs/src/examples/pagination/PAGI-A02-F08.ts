import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A02-F08',
  title: 'Fixed Item Count (No Layout Shift)',
  description:
    'The default truncation keeps the same number of items on every page.',
  expected: 'Step through pages: the item count in the log stays 9.',
  attributes: [['total-pages', '30']],
  setup({ element, log, button }) {
    button('Next and count', () => {
      element.next();
      log(`page ${element.page}: ${element.items.length} items`);
    });
  },
});
