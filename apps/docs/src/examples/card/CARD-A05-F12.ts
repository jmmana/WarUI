import { cardActionsExample, check } from '../../lib/card-actions-example.js';

export default cardActionsExample({
  featureId: 'CARD-A05-F12',
  title: 'Action result feedback inside the card',
  expectedBehavior:
    'Add to cart runs a task; on success the card shows Added in place (announced) and reverts after three seconds. Failures stay visible.',
  controls: [check('fail', 'Make the task fail')],
  events: ['war-action-result-change'],
  setup(card, v) {
    card.addEventListener('war-action', (event) => {
      const { until } = (event as CustomEvent).detail as {
        until: (task: Promise<unknown>) => void;
      };
      until(
        new Promise((resolve, reject) =>
          setTimeout(
            () => (v.fail ? reject(new Error('failed')) : resolve(undefined)),
            600,
          ),
        ),
      );
    });
  },
  props: () => ({
    primaryAction: {
      id: 'cart',
      label: 'Add to cart',
      successMessage: 'Added to cart',
      errorMessage: 'Could not add to cart',
    },
  }),
});
