import { cardActionsExample, check } from '../../lib/card-actions-example.js';

export default cardActionsExample({
  featureId: 'CARD-A05-F05',
  title: 'Action loading and disabled states',
  expectedBehavior:
    'Save runs a three second task (via until) and shows a spinner; loading and disabled actions ignore clicks and say so to assistive technology.',
  controls: [
    check('loading', 'Wishlist loading'),
    check('disabled', 'Share disabled'),
  ],
  props: (v) => ({
    primaryAction: { id: 'save', label: 'Save' },
    secondaryActions: [
      { id: 'wish', label: 'Wishlist' },
      { id: 'share', label: 'Share', icon: '↗', iconOnly: true },
    ],
    actionLoading: v.loading ? ['wish'] : [],
    actionDisabled: v.disabled ? ['share'] : [],
  }),
  markup: '<p slot="body" data-status>Press Save.</p>',
  events: [],
  setup(card) {
    card.addEventListener('war-action', (event) => {
      const detail = (event as CustomEvent).detail as {
        id: string;
        until: (task: Promise<unknown>) => void;
      };
      if (detail.id !== 'save') return;
      detail.until(new Promise((resolve) => setTimeout(resolve, 3000)));
    });
  },
});
