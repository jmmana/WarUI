import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A01-F05',
  title: 'Controlled page mode',
  description:
    'The host owns the page: it cancels war-before-change and applies the value itself.',
  expected:
    'With "Accept changes" off, clicks only log; the external input moves the pager.',
  attributes: [
    ['total-items', '95'],
    ['page', '2'],
  ],
  events: ['war-page-change', 'war-change-cancelled'],
  setup({ doc, element, log, button }) {
    let accept = true;
    const box = doc.createElement('input');
    box.type = 'checkbox';
    box.checked = true;
    box.setAttribute('aria-label', 'Accept changes');
    box.addEventListener('change', () => {
      accept = box.checked;
      log(`accept=${accept}`);
    });
    element.addEventListener('war-before-change', (event: Event) => {
      const { page, source } = (event as CustomEvent).detail;
      if (source === 'api') return;
      log(`requested page ${page}`);
      if (!accept) event.preventDefault();
    });
    button('Set external page 7', () => element.goTo(7));
    element.parentElement?.prepend(box, ' Accept changes ');
  },
});
