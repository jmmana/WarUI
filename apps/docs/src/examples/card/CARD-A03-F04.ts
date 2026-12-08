import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A03-F04',
  title: 'Keyboard navigation among selectable cards',
  expectedBehavior:
    'Arrow keys, Home and End move focus; only one card is a tab stop.',
  controls: [
    choice('orientation', 'Orientation', 'both', [
      'both',
      'horizontal',
      'vertical',
    ]),
  ],
  attributes: { heading: 'One', interactive: '', 'roving-tabindex': '' },
  markup: '',
  group(card, values) {
    const group = card.ownerDocument.createElement('div');
    group.style.cssText = 'display:grid;gap:0.5rem';
    for (const name of ['One', 'Two', 'Three', 'Four']) {
      const item = card.ownerDocument.createElement('war-card');
      item.setAttribute('heading', name);
      item.setAttribute('interactive', '');
      item.setAttribute('roving-tabindex', '');
      item.setAttribute('orientation', String(values.orientation));
      if (name === 'Three') item.setAttribute('disabled', '');
      group.append(item);
    }
    return group;
  },
});
