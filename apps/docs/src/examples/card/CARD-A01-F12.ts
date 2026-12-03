import { cardExample, check } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A01-F12',
  title: 'Empty state inside card',
  expectedBehavior: 'Empty state appears and disappears correctly.',
  controls: [
    check('content', 'Has content', false),
    {
      name: 'empty',
      label: 'Empty message',
      type: 'text',
      default: 'No activity yet',
    },
  ],
  attributes: { heading: 'Recent activity' },
  apply(card, values) {
    card.setAttribute('empty', String(values.empty));
    if (values.content)
      card.append(
        Object.assign(document.createElement('p'), {
          textContent: 'Signed in from a new device.',
        }),
      );
  },
});
