import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A03-F10',
  title: 'Infinite-Scroll Trigger Mode',
  description:
    'The next page loads when the end of the list scrolls into view.',
  expected: 'Scroll the box; the button remains as a keyboard fallback.',
  attributes: [
    ['total-items', '60'],
    ['variant', 'infinite'],
  ],
  events: ['war-page-change'],
  setup({ doc, element }) {
    const box = doc.createElement('div');
    box.style.cssText = 'block-size: 14rem; overflow: auto';
    const items = doc.createElement('ul');
    element.before(box);
    box.append(items, element);
    const append = () => {
      const start = (element.page - 1) * 10;
      for (let n = start + 1; n <= start + 10; n++)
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
