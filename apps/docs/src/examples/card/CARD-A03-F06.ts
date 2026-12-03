import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A03-F06',
  title: 'Drag-and-drop reordering',
  expectedBehavior:
    'Drag a card, or press Alt+Arrow keys, to change the order.',
  controls: [check('reorderable', 'Reorderable', true)],
  attributes: { heading: 'Sales', interactive: '', reorderable: '' },
  markup: '',
  group(card, values) {
    const group = card.ownerDocument.createElement('div');
    group.style.cssText = 'display:grid;gap:0.5rem';
    for (const name of ['Sales', 'Traffic', 'Errors']) {
      const item = card.ownerDocument.createElement('war-card');
      item.setAttribute('heading', name);
      item.setAttribute('interactive', '');
      if (values.reorderable) item.setAttribute('reorderable', '');
      group.append(item);
    }
    return group;
  },
});
