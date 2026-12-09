import { cardExample, check } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A03-F03',
  title: 'Multiple selection',
  expectedBehavior:
    'Each card toggles independently and the count is announced.',
  controls: [check('read-only', 'Read-only', false)],
  attributes: { heading: 'Beach', selectable: '' },
  markup: '',
  group(card, values) {
    const group = card.ownerDocument.createElement('div');
    group.style.cssText = 'display:grid;gap:0.5rem';
    for (const name of ['Beach', 'Forest', 'City']) {
      const item = card.ownerDocument.createElement('war-card');
      item.setAttribute('heading', name);
      item.setAttribute('selectable', '');
      if (values['read-only']) item.setAttribute('read-only', '');
      group.append(item);
    }
    return group;
  },
});
