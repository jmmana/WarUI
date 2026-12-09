import { paginationFeature } from '../../lib/pagination-feature-example.js';

const PAGE_ITEMS = Array.from({ length: 95 }, (_, i) => `Record ${i + 1}`);

export default paginationFeature({
  id: 'PAGI-A06-F09',
  title: 'Client-side slicing helpers',
  description: 'paginate() slices an array for the current page.',
  expected: 'The list shows exactly the records of the page.',
  attributes: [['total-items', '95']],
  setup({ doc, element, target }) {
    const items = doc.createElement('ul');
    target.append(items);
    const show = () =>
      void import('@warlockcode/warui').then(({ paginate }) =>
        items.replaceChildren(
          ...paginate(PAGE_ITEMS, element.page, 10).items.map((text) =>
            Object.assign(doc.createElement('li'), { textContent: text }),
          ),
        ),
      );
    element.addEventListener('war-page-change', show);
    show();
  },
});
