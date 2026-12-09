import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A12-F09',
  title: 'Zero layout shift via fixed slot count and reserved widths',
  description:
    'A constant item count and a reserved item width keep controls from moving.',
  expected: 'Page through 998 to 1002: nothing shifts.',
  attributes: [
    ['total-pages', '2000'],
    ['page', '998'],
  ],
  setup({ element, log, button }) {
    element.style.setProperty('--war-pagination-item-size', '3.5rem');
    button('Next', () => {
      element.next();
      log(`page ${element.page}: ${element.items.length} items`);
    });
  },
});
