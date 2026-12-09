import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A06-F04',
  title: 'Controlled vs uncontrolled state',
  description:
    'Uncontrolled by default; cancel war-before-change to control the page.',
  expected: 'In controlled mode the page only moves when the host sets it.',
  attributes: [['total-items', '95']],
  events: ['war-page-change'],
  setup({ element, log, button }) {
    let controlled = false;
    element.addEventListener('war-before-change', (event: Event) => {
      if (!controlled) return;
      event.preventDefault();
      log(`host received ${(event as CustomEvent).detail.page}`);
    });
    button('Toggle controlled', () => {
      controlled = !controlled;
      log(`controlled=${controlled}`);
    });
    button('Host sets page 4', () => {
      element.page = 4;
    });
  },
});
