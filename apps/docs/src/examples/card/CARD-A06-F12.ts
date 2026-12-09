import {
  cardGroupExample,
  demoCards,
  text,
} from '../../lib/card-group-example.js';

export default cardGroupExample({
  featureId: 'CARD-A06-F12',
  title: 'Empty group and zero-result handling',
  expectedBehavior:
    'A filter that matches nothing shows the empty state with a Clear filter action that brings the cards back.',
  controls: [text('filter', 'Filter', 'zzz')],
  attributes: { label: 'Products' },
  cards: demoCards('product', 3),
  apply(group, values, target) {
    group.filter = String(values['filter']);
    const empty = target.ownerDocument.createElement('div');
    empty.slot = 'empty';
    empty.innerHTML = '<p>No products found.</p>';
    const clear = target.ownerDocument.createElement('button');
    clear.type = 'button';
    clear.textContent = 'Clear filters';
    clear.addEventListener('click', () => group.clearFilter());
    empty.append(clear);
    group.append(empty);
  },
});
