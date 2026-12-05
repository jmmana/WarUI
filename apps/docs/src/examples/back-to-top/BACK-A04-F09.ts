import { backToTopDemo, backToTopExample, backToTopSource } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A04-F09',
    title: 'Keyboard shortcut',
    description: 'Return to the top with Alt+Home, except while typing.',
    expectedBehavior: 'Alt+Home scrolls the page; the shortcut is ignored in the input.',
    controls: [],
    render(target) {
      const { root, button } = backToTopDemo(target.ownerDocument, [['threshold', '40'], ['shortcut', 'Alt+Home']]);
      const input = target.ownerDocument.createElement('input');
      input.setAttribute('aria-label', 'Try typing here');
      input.placeholder = 'Shortcut is ignored while typing';
      root.prepend(input);
      button.showLabel = true;
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['shortcut', 'Alt+Home']]),
);
