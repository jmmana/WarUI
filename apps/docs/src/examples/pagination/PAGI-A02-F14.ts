import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A02-F14',
  title: 'Accessible Item Labelling Hook',
  description: 'getItemLabel writes the accessible name of each page.',
  expected: 'The log lists the accessible names of the visible pages.',
  attributes: [['total-pages', '20']],
  setup({ element, log, button }) {
    element.getItemLabel = (page: number, current: boolean) =>
      current ? `Results page ${page}, selected` : `Results page ${page}`;
    button('Read labels', () =>
      log(
        [...element.shadowRoot!.querySelectorAll('[data-type=page]')]
          .map((node) => node.getAttribute('aria-label'))
          .join('; '),
      ),
    );
  },
});
