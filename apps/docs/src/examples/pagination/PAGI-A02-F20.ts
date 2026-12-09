import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A02-F20',
  title: 'Per-Type Slots',
  description: 'Each control type and ellipsis has its own slot.',
  expected: 'Every slot shows its replacement.',
  attributes: [
    ['total-pages', '20'],
    ['page', '10'],
    ['show-first-button', true],
    ['show-last-button', true],
  ],
  setup({ doc, element }) {
    for (const [slot, icon] of [
      ['previous-icon', '◀'],
      ['next-icon', '▶'],
      ['start-ellipsis', '←·'],
      ['end-ellipsis', '·→'],
    ] as const) {
      const node = doc.createElement('span');
      node.slot = slot;
      node.textContent = icon;
      element.append(node);
    }
  },
});
