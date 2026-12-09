import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A12-F07',
  title: 'Stable item keys across navigation',
  description:
    'Page buttons are keyed by page, so the same DOM node survives navigation.',
  expected: 'The marked node keeps its mark after moving.',
  attributes: [
    ['total-pages', '20'],
    ['page', '5'],
  ],
  setup({ element, log, button }) {
    const node = () =>
      element.shadowRoot!.querySelector<HTMLElement>('[data-key=page-20]')!;
    button('Mark page 20', () => {
      node().dataset.mark = 'kept';
    });
    button('Next and check', () => {
      element.next();
      void element.updateComplete.then(() =>
        log(`page 20 mark: ${node().dataset.mark ?? 'lost'}`),
      );
    });
  },
});
