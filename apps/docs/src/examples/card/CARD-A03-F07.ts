import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A03-F07',
  title: 'Long-press and context actions',
  expectedBehavior:
    'Long-press, right-click or the context-menu key opens the actions.',
  controls: [
    {
      name: 'long-press-delay',
      label: 'Long press (ms)',
      type: 'number',
      default: 500,
      min: 100,
      max: 2000,
    },
  ],
  attributes: { heading: 'Holiday photo', interactive: '' },
  markup:
    '<p slot="body">Right-click, long-press, or press the context-menu key.</p>',
  apply(card, values) {
    card.setAttribute('long-press-delay', String(values['long-press-delay']));
    (card as HTMLElement & { contextActions: unknown }).contextActions = [
      { id: 'share', label: 'Share' },
      { id: 'delete', label: 'Delete' },
    ];
  },
});
