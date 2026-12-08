import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A03-F09',
  title: 'Loading and pending interactive state',
  expectedBehavior:
    'A pending card shows a spinner, is aria-busy and ignores activation.',
  controls: [
    check('pending', 'Pending', false),
    check('disabled', 'Disabled', false),
  ],
  attributes: { heading: 'Add to cart', interactive: '' },
  markup: '<p slot="body">Click to start a two second request.</p>',
  apply(card, values) {
    if (values.pending) card.setAttribute('pending', '');
    if (values.disabled) card.setAttribute('disabled', '');
    card.addEventListener('war-activate', () => {
      void (
        card as HTMLElement & {
          runPending(task: () => Promise<void>): Promise<void>;
        }
      ).runPending(
        () => new Promise<void>((resolve) => setTimeout(resolve, 2000)),
      );
    });
  },
});
