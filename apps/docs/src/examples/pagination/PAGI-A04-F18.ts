import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A04-F18',
  title: 'Custom page-size selector component',
  description:
    'The size-selector slot takes your own control, which calls setPageSize.',
  expected: 'The segmented buttons change the page size.',
  attributes: [['total-items', '95']],
  events: ['war-page-size-change'],
  setup({ doc, element, button }) {
    element.showPageSizeSelector = true;
    const group = doc.createElement('span');
    group.slot = 'size-selector';
    for (const size of [10, 25, 50]) {
      const choice = doc.createElement('button');
      choice.type = 'button';
      choice.textContent = `${size}/page`;
      choice.addEventListener('click', () => element.setPageSize(size));
      group.append(choice);
    }
    element.append(group);
  },
});
