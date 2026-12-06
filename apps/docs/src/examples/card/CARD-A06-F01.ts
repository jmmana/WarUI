import {
  cardGroupExample,
  check,
  choice,
  demoCards,
} from '../../lib/card-group-example.js';

export default cardGroupExample({
  featureId: 'CARD-A06-F01',
  title: 'Card group container',
  expectedBehavior:
    'Cards inside the group share the gap and the selection mode; arrow keys move focus between them.',
  controls: [
    choice('gap', 'Gap', 'md', ['none', 'xs', 'sm', 'md', 'lg', 'xl']),
    choice('selection-mode', 'Selection mode', 'single', [
      'none',
      'single',
      'multiple',
    ]),
    check('horizontal', 'Horizontal', false),
  ],
  attributes: { label: 'Plans' },
  cards: demoCards('plan', 3),
  apply(group, values) {
    group.gap = String(values['gap']);
    group.selectionMode = String(values['selection-mode']) as 'none';
    group.orientation = values['horizontal'] ? 'horizontal' : 'vertical';
  },
});
