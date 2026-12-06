import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A07-F11',
  title: 'Drag-and-drop accessibility',
  expectedBehavior:
    'Alt+Arrow moves a card, the move is announced and the instructions are exposed as a description.',
  controls: [
    choice('reorder-instructions', 'Instructions', '', [
      '',
      'Use Alt and the arrow keys',
    ]),
  ],
  attributes: { heading: 'Alpha', reorderable: '', interactive: '' },
  markup: '',
  group(card, values) {
    const group = card.ownerDocument.createElement('div');
    group.style.cssText = 'display:grid;gap:0.5rem';
    for (const name of ['Alpha', 'Beta', 'Gamma']) {
      const item = card.ownerDocument.createElement('war-card');
      item.setAttribute('heading', name);
      item.setAttribute('reorderable', '');
      item.setAttribute('interactive', '');
      if (values['reorder-instructions'])
        item.setAttribute(
          'reorder-instructions',
          String(values['reorder-instructions']),
        );
      group.append(item);
    }
    return group;
  },
});
