import { cardActionsExample, check } from '../../lib/card-actions-example.js';

export default cardActionsExample({
  featureId: 'CARD-A05-F02',
  title: 'Icon-button actions',
  expectedBehavior:
    'Icon buttons are at least 44px, announce their label and show a tooltip on hover or focus.',
  controls: [
    check('tooltips', 'Show tooltips', true),
    check('many', 'Add more icons'),
  ],
  props: (v) => ({
    primaryAction: { id: 'buy', label: 'Buy now' },
    secondaryActions: [
      {
        id: 'fav',
        label: 'Favourite',
        icon: '♥',
        iconOnly: true,
        tooltip: v.tooltips ? 'Add to favourites' : undefined,
      },
      {
        id: 'share',
        label: 'Share',
        icon: '↗',
        iconOnly: true,
        tooltip: v.tooltips ? 'Share this product' : undefined,
      },
      ...(v.many
        ? [1, 2, 3, 4, 5].map((n) => ({
            id: `extra${n}`,
            label: `Extra ${n}`,
            icon: String(n),
            iconOnly: true,
          }))
        : []),
    ],
  }),
});
