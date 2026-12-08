import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A08-F10', {
  title: 'Custom templates and slots',
  text: 'Hint, empty state and footer accept your own content.',
  setup({ element, button }) {
    for (const [slot, text] of [
      ['hint', 'You can change it later'],
      ['empty', 'No plans yet'],
      ['footer', 'Prices exclude tax'],
    ] as const) {
      const node = element.ownerDocument.createElement('em');
      node.slot = slot;
      node.textContent = text;
      element.append(node);
    }
    button('Empty the list', () => {
      element.options = [];
    });
  },
});
