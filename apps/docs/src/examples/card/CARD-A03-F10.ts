import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A03-F10',
  title: 'Double-click and secondary activation',
  expectedBehavior:
    'A single click selects the file, a double click or Shift+Enter opens it.',
  controls: [
    {
      name: 'double-activate-delay',
      label: 'Threshold (ms)',
      type: 'number',
      default: 400,
      min: 100,
      max: 1000,
    },
  ],
  attributes: { heading: 'report.pdf', interactive: '' },
  markup:
    '<p slot="body" data-status>Click once, double click, or press Shift+Enter.</p>',
  apply(card, values) {
    card.setAttribute(
      'double-activate-delay',
      String(values['double-activate-delay']),
    );
    const status = (): Element | null => card.querySelector('[data-status]');
    card.addEventListener('war-activate', () => {
      const el = status();
      if (el) el.textContent = 'Selected.';
    });
    card.addEventListener('war-double-activate', () => {
      const el = status();
      if (el) el.textContent = 'Opened.';
    });
  },
});
