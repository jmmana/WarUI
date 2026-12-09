import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A04-F05',
  title: 'Controlled vs uncontrolled page size',
  description:
    'Uncontrolled by default; cancel war-before-change to own the size.',
  expected:
    'With control on, the selector only changes when the host applies it.',
  attributes: [
    ['total-items', '95'],
    ['show-page-size-selector', true],
  ],
  events: ['war-page-size-change', 'war-change-cancelled'],
  setup({ element, log, button }) {
    let controlled = false;
    element.addEventListener('war-before-change', (event: Event) => {
      const { pageSize, source } = (event as CustomEvent).detail;
      if (!controlled || source !== 'size-selector') return;
      event.preventDefault();
      log(`host decides about ${pageSize}`);
      queueMicrotask(() => element.setPageSize(pageSize));
    });
    button('Toggle controlled', () => {
      controlled = !controlled;
      log(`controlled=${controlled}`);
    });
  },
});
