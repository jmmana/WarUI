import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A10-F18',
  title: 'Headless Mode',
  description:
    'Use the element only for its state and item model and draw your own markup.',
  expected: 'The custom buttons are drawn from element.items.',
  attributes: [['total-items', '95']],
  setup({ doc, element, target, button }) {
    element.hidden = true;
    const own = doc.createElement('div');
    target.append(own);
    const draw = async () => {
      await element.updateComplete;
      own.replaceChildren(
        ...element.items.map((item: { type: string; page?: number }) => {
          const node = doc.createElement('button');
          node.type = 'button';
          node.textContent =
            item.type === 'page' ? `[${item.page}]` : item.type;
          node.disabled = item.page === undefined;
          node.addEventListener('click', () => element.goTo(item.page!));
          return node;
        }),
      );
    };
    element.addEventListener('war-page-change', () => void draw());
    queueMicrotask(() => void draw());
  },
});
