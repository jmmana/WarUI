import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A04-F17',
  title: 'Cancelable before-change hooks',
  description:
    'war-before-change covers size changes and jumps and can be cancelled.',
  expected: 'Page 5 and size 100 are refused.',
  attributes: [
    ['total-items', '95'],
    ['show-page-size-selector', true],
    ['show-quick-jumper', true],
  ],
  events: ['war-change-cancelled', 'war-change'],
  setup({ element }) {
    element.addEventListener('war-before-change', (event: Event) => {
      const { page, pageSize } = (event as CustomEvent).detail;
      if (page === 5 || pageSize === 100) event.preventDefault();
    });
  },
});
