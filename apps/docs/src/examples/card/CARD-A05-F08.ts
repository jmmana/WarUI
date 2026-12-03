import {
  cardActionsExample,
  check,
  choice,
} from '../../lib/card-actions-example.js';

export default cardActionsExample({
  featureId: 'CARD-A05-F08',
  title: 'Action alignment and full-width options',
  expectedBehavior:
    'Actions pack to the start, centre or end of the logical writing direction; a single action can span the width. Focus order never changes.',
  controls: [
    choice('actions-align', 'Alignment', 'end', ['start', 'center', 'end']),
    check('full-width-action', 'Full-width single action'),
    check('two', 'Two actions'),
  ],
  attrs: ['actions-align', 'full-width-action'],
  props: (v) => ({
    primaryAction: { id: 'buy', label: 'Buy now' },
    secondaryActions: v.two ? [{ id: 'wish', label: 'Wishlist' }] : [],
  }),
});
