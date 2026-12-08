import { cardActionsExample } from '../../lib/card-actions-example.js';

export default cardActionsExample({
  featureId: 'CARD-A05-F03',
  title: 'Overflow menu for additional actions',
  expectedBehavior:
    'Actions beyond the limit move into a More menu that announces how many it holds; the primary action never moves.',
  controls: [
    {
      name: 'max-visible-actions',
      label: 'Max visible',
      type: 'number',
      default: 2,
      min: 0,
      max: 6,
    },
  ],
  attrs: ['max-visible-actions'],
  events: ['war-action', 'war-action-menu-change'],
  props: () => ({
    primaryAction: { id: 'buy', label: 'Buy now' },
    secondaryActions: ['Wishlist', 'Compare', 'Share', 'Report'].map(
      (label) => ({ id: label.toLowerCase(), label }),
    ),
  }),
});
