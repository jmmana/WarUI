import { cardActionsExample, check } from '../../lib/card-actions-example.js';

export default cardActionsExample({
  featureId: 'CARD-A05-F11',
  title: 'Disable all actions while busy',
  expectedBehavior:
    'busy dims and disables every action and sets aria-busy on the action group; actions-disabled disables them without the busy look.',
  controls: [
    check('busy', 'Busy', true),
    check('actions-disabled', 'Actions disabled'),
  ],
  attrs: ['busy', 'actions-disabled'],
  props: () => ({
    primaryAction: { id: 'pay', label: 'Pay now' },
    secondaryActions: [
      { id: 'cancel', label: 'Cancel order' },
      {
        id: 'help',
        label: 'Help',
        actionType: 'link',
        href: 'https://example.com/help',
      },
    ],
  }),
});
