import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A02-F21',
  title: 'Headless Item Model',
  description:
    'The items getter and paginationRange expose the item model without markup.',
  expected: 'The log prints the model for the current page.',
  attributes: [['total-pages', '20']],
  setup({ element, log, button }) {
    const show = () =>
      log(
        element.items
          .map((item: { type: string; page?: number }) =>
            item.type === 'page' ? item.page : item.type,
          )
          .join(' | '),
      );
    element.addEventListener('war-page-change', show);
    button('Read items', show);
  },
});
