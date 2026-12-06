import { cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A08-F10',
  title: 'Runtime theme switching without layout thrashing',
  expectedBehavior:
    'A scheme switch repaints through custom properties only; a padding token change reflows.',
  controls: [
    choice('theme', 'Scheme', 'dark', ['light', 'dark', 'high-contrast']),
    choice('--war-card-padding', 'Padding', '1rem', ['0.5rem', '1rem', '2rem']),
  ],
  attributes: { heading: 'Theme switch' },
  markup: '<p slot="body">Quarterly report, ready to review.</p>',
  sourceAttributes: { heading: 'Theme switch', theme: 'dark' },
  apply: (card, values) => {
    card.setAttribute('theme', String(values.theme));
    card.style.setProperty(
      '--war-card-padding',
      String(values['--war-card-padding']),
    );
  },
});
