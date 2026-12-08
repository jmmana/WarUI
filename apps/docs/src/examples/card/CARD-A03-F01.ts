import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A03-F01',
  title: 'Clickable card with activation event',
  expectedBehavior: 'Clicking the card or pressing Enter fires war-activate.',
  controls: [
    check('interactive', 'Clickable', true),
    check('href', 'Link (href)', false),
    check('disabled', 'Disabled', false),
  ],
  attributes: { heading: 'Trail shoes' },
  markup:
    '<p slot="body">Click or press Enter. <span data-status>No activation yet.</span></p>',
  apply(card, values) {
    if (values.interactive) card.setAttribute('interactive', '');
    if (values.href) card.setAttribute('href', '#product');
    if (values.disabled) card.setAttribute('disabled', '');
    card.addEventListener('war-activate', (event) => {
      const status = card.querySelector('[data-status]');
      if (status)
        status.textContent = `Activated by ${(event as CustomEvent).detail.source}.`;
    });
  },
});
