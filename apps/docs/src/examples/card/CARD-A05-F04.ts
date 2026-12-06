import { cardActionsExample, check } from '../../lib/card-actions-example.js';

export default cardActionsExample({
  featureId: 'CARD-A05-F04',
  title: 'Destructive action confirmation',
  expectedBehavior:
    'Delete asks for confirmation first; Cancel or Escape aborts, Delete proceeds. The prompt takes focus and keeps Tab inside.',
  controls: [
    check('confirm-destructive', 'Require confirmation', true),
    {
      name: 'confirm-timeout',
      label: 'Timeout (ms, 0 = none)',
      type: 'number',
      default: 0,
      min: 0,
      max: 20000,
    },
  ],
  attrs: ['confirm-destructive', 'confirm-timeout'],
  props: () => ({
    secondaryActions: [{ id: 'delete', label: 'Delete', destructive: true }],
  }),
});
