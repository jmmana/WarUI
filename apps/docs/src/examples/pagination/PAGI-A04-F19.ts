import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A04-F19',
  title: 'Custom quick-jumper component',
  description: 'The jumper slot takes your own control, which calls goTo.',
  expected: 'Dragging the range input moves through the pages.',
  attributes: [['total-items', '95']],
  events: ['war-page-change'],
  setup({ doc, element }) {
    element.showQuickJumper = true;
    const range = doc.createElement('input');
    range.slot = 'jumper';
    range.type = 'range';
    range.min = '1';
    range.max = '10';
    range.value = '1';
    range.setAttribute('aria-label', 'Page');
    range.addEventListener('change', () => element.goTo(Number(range.value)));
    element.append(range);
  },
});
