import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A11-F03',
  title: 'Navigation commands and guards',
  description: 'Commands navigate and war-before-change guards them.',
  expected: 'Page 3 is refused whether clicked or commanded.',
  attributes: [['total-items', '95']],
  events: ['war-page-change', 'war-change-cancelled'],
  setup({ element, button }) {
    element.addEventListener('war-before-change', (event: Event) => {
      if ((event as CustomEvent).detail.page === 3) event.preventDefault();
    });
    for (const method of ['first', 'previous', 'next', 'last'])
      button(method, () => element[method]());
    button('goTo(3)', () => element.goTo(3));
  },
});
