import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A07-F08',
  title: 'Keyboard navigation within card groups',
  expectedBehavior: 'One card is a tab stop; arrows, Home and End move focus.',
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
    for (const name of ['One', 'Two', 'Three']) {
      const item = card.ownerDocument.createElement('war-card');
      item.setAttribute('heading', name);
      item.setAttribute('interactive', '');
      item.setAttribute('roving-tabindex', '');
      item.setAttribute('orientation', String(values['orientation']));
      group.append(item);
    }
    return group;
  },
});
