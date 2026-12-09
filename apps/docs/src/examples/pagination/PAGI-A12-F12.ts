import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A12-F12',
  title: 'Rapid-click coalescing',
  description: 'A burst of clicks becomes one change.',
  expected: 'Press the burst button: one event for page 6.',
  attributes: [
    ['total-items', '95'],
    ['debounce', '500'],
  ],
  events: ['war-page-change'],
  setup({ element, button }) {
    button('Click Next 5 times', () => {
      const next =
        element.shadowRoot!.querySelector<HTMLButtonElement>(
          '[data-type=next]',
        )!;
      let page = element.page;
      const timer = setInterval(() => {
        if (++page > element.page + 5) return clearInterval(timer);
        next.click();
      }, 50);
    });
  },
});
