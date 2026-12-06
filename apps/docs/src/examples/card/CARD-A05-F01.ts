import { cardActionsExample } from '../../lib/card-actions-example.js';

export default cardActionsExample({
  featureId: 'CARD-A05-F01',
  title: 'Primary and secondary action buttons',
  expectedBehavior:
    'The primary action is filled and comes first; the secondary action is quieter. Both are native buttons reachable with Tab.',
  controls: [
    {
      name: 'primary',
      label: 'Primary label',
      type: 'text',
      default: 'Buy now',
    },
    {
      name: 'secondary',
      label: 'Secondary label',
      type: 'text',
      default: 'Add to wishlist',
    },
  ],
  props: (v) => ({
    primaryAction: v.primary
      ? { id: 'buy', label: String(v.primary) }
      : undefined,
    secondaryActions: v.secondary
      ? [{ id: 'wish', label: String(v.secondary) }]
      : [],
  }),
});
