import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A07-F12',
  title: 'Preserving Selection Across Pages',
  description: 'The host keeps selected ids, so they survive paging.',
  expected: 'Tick rows, change page and come back: they stay ticked.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  setup({ doc, element }) {
    const selected = new Set<number>();
    const list = doc.createElement('div');
    element.before(list);
    const show = () => {
      const { start, end } = element.getRangeInfo();
      list.replaceChildren(
        ...Array.from({ length: end - start + 1 }, (_, i) => {
          const id = start + i;
          const label = doc.createElement('label');
          label.style.display = 'block';
          const box = doc.createElement('input');
          box.type = 'checkbox';
          box.checked = selected.has(id);
          box.addEventListener('change', () => {
            if (box.checked) selected.add(id);
            else selected.delete(id);
            element.selectedCount = selected.size;
          });
          label.append(box, ` Row ${id}`);
          return label;
        }),
      );
    };
    element.addEventListener('war-change', show);
    queueMicrotask(show);
  },
});
