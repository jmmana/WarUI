import { cardActionsExample, choice } from '../../lib/card-actions-example.js';

export default cardActionsExample({
  featureId: 'CARD-A05-F07',
  title: 'Link-style actions',
  expectedBehavior:
    'As a link the action is an anchor with an href and opens in a new tab; as a button it is a command. Both share the group.',
  controls: [choice('type', 'Learn more as', 'link', ['link', 'button'])],
  props: (v) => ({
    primaryAction: { id: 'buy', label: 'Buy now' },
    secondaryActions: [
      v.type === 'link'
        ? {
            id: 'docs',
            label: 'Learn more',
            actionType: 'link',
            href: 'https://example.com/docs',
            target: '_blank',
          }
        : { id: 'docs', label: 'Learn more', actionType: 'button' },
    ],
  }),
});
