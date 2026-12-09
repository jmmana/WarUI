import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A11-F04',
  title: 'Controlled and uncontrolled state with change events',
  description:
    'Own the state with war-before-change, or let the element keep it.',
  expected: 'In controlled mode only the host moves the page.',
  attributes: [['total-items', '95']],
  events: ['war-change', 'war-change-cancelled'],
  setup({ element, log, button }) {
    let controlled = false;
    element.addEventListener('war-before-change', (event: Event) => {
      if (controlled) event.preventDefault();
    });
    button('Toggle controlled', () => {
      controlled = !controlled;
      log(`controlled=${controlled}`);
    });
    button('Host sets page 6', () => {
      element.page = 6;
    });
  },
});
