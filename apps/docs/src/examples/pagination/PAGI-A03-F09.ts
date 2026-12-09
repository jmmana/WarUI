import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A03-F09',
  title: 'Load-More Button Mode',
  description: 'A Load more button that appends results.',
  expected: 'Each press adds 10 records; it disables at the end.',
  attributes: [
    ['total-items', '95'],
    ['variant', 'load-more'],
  ],
  setup({ doc, element, target }) {
    const items = doc.createElement('ul');
    target.append(items);
    const append = () => {
      const start = (element.page - 1) * 10;
      for (let n = start + 1; n <= Math.min(95, start + 10); n++)
        items.append(
          Object.assign(doc.createElement('li'), {
            textContent: `Record ${n}`,
          }),
        );
    };
    element.addEventListener('war-page-change', append);
    append();
  },
});
