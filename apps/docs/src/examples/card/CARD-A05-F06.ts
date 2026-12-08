import { cardActionsExample, choice } from '../../lib/card-actions-example.js';

export default cardActionsExample({
  featureId: 'CARD-A05-F06',
  title: 'Toggle and switch actions',
  expectedBehavior:
    'The control flips between on and off, exposes aria-pressed or aria-checked and fires war-action-toggle with the new value.',
  controls: [choice('actionType', 'Control', 'switch', ['switch', 'toggle'])],
  events: ['war-action-toggle'],
  props: (v) => ({
    secondaryActions: [
      { id: 'email', label: 'Email alerts', actionType: v.actionType },
    ],
  }),
});
