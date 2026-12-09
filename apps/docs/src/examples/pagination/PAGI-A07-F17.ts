import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A07-F17',
  title: 'Infinite Scroll as an Alternative Mode',
  description: 'Infinite scroll replaces numbered pages for the same data.',
  expected: 'Scroll the box, or switch back to numbers.',
  attributes: [
    ['total-items', '60'],
    ['variant', 'infinite'],
  ],
  events: ['war-page-change'],
  setup({ doc, element, button }) {
    const box = doc.createElement('div');
    box.style.cssText = 'block-size: 12rem; overflow: auto';
    const items = doc.createElement('ul');
    element.before(box);
    box.append(items, element);
    const append = () => {
      const { start, end } = element.getRangeInfo();
      for (let n = start; n <= end; n++)
        items.append(
          Object.assign(doc.createElement('li'), { textContent: `Item ${n}` }),
        );
    };
    element.addEventListener('war-page-change', append);
    queueMicrotask(append);
    button('Numbered pages', () => {
      element.variant = 'numeric';
    });
  },
});
