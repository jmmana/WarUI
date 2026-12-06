import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A07-F12',
  title: 'Testing hooks for accessibility verification',
  expectedBehavior:
    'data-testid is propagated to the actions and getAccessibilitySnapshot() returns serialisable data.',
  controls: [check('selectable', 'Selectable', true)],
  attributes: {
    heading: 'Snapshot',
    'data-testid': 'demo-card',
    interactive: '',
  },
  markup: '<a slot="body" href="#">Read more</a>',
  apply(card, values) {
    if (values['selectable']) card.setAttribute('selectable', '');
    const out = card.ownerDocument.createElement('pre');
    const show = (): void => {
      out.textContent = JSON.stringify(
        (
          card as unknown as { getAccessibilitySnapshot(): unknown }
        ).getAccessibilitySnapshot(),
        null,
        2,
      );
    };
    card.addEventListener('click', () => setTimeout(show));
    setTimeout(show, 50);
    card.append(out);
  },
});
