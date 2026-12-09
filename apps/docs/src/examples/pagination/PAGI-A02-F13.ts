import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A02-F13',
  title: 'Custom Labels and Icons for Edge Controls',
  description:
    'Edge icons are slots and the control names come from the message catalog.',
  expected: 'The custom arrows replace the default glyphs.',
  attributes: [
    ['total-pages', '20'],
    ['show-first-button', true],
    ['show-last-button', true],
  ],
  setup({ doc, element, button }) {
    for (const [slot, icon] of [
      ['first-icon', '⇤'],
      ['previous-icon', '←'],
      ['next-icon', '→'],
      ['last-icon', '⇥'],
    ] as const) {
      const node = doc.createElement('span');
      node.slot = slot;
      node.textContent = icon;
      element.append(node);
    }
    button('Spanish labels', () => {
      element.lang = 'es';
      element.edgeContent = 'both';
    });
  },
});
