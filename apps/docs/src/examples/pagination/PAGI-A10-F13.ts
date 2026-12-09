import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A10-F13',
  title: 'Icon Replacement',
  description: 'Edge icons are slots.',
  expected: 'Text arrows replace the default glyphs.',
  attributes: [
    ['total-items', '95'],
    ['show-first-button', true],
    ['show-last-button', true],
  ],
  setup({ doc, element }) {
    for (const [slot, icon] of [
      ['first-icon', '⏮'],
      ['previous-icon', '◀'],
      ['next-icon', '▶'],
      ['last-icon', '⏭'],
    ] as const) {
      const node = doc.createElement('span');
      node.slot = slot;
      node.textContent = icon;
      element.append(node);
    }
  },
});
