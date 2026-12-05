import { backToTopDemo, backToTopExample, backToTopSource, choice } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A04-F02',
    title: 'New items badge',
    description: 'Show and announce the number of new items below the fold.',
    expectedBehavior: 'Choose a count and activate the button to jump to the new items.',
    controls: [choice('count', 'New items', '8', ['0', '8', '42', '120'])],
    render(target, { count }) {
      const { root, panel, button } = backToTopDemo(target.ownerDocument, [['threshold', '40'], ['badge', String(count)], ['badge-target', '#new-items']]);
      const items = target.ownerDocument.createElement('h2');
      items.id = 'new-items';
      items.textContent = 'New items';
      panel.append(items);
      button.showLabel = true;
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['badge', '8'], ['badge-target', '#new-items']]),
);
