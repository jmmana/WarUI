import { cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A08-F01',
  title: 'Core design-token surface',
  expectedBehavior:
    'The card appearance tracks the --war-card-* tokens set on the host.',
  controls: [
    choice(
      '--war-card-background',
      'Background',
      'var(--war-color-primary-container)',
      [
        'var(--war-color-surface)',
        'var(--war-color-primary-container)',
        'var(--war-color-success-container)',
      ],
    ),
    choice('--war-card-padding', 'Padding', '1.5rem', [
      '0.5rem',
      '1rem',
      '1.5rem',
      '2.5rem',
    ]),
    choice('--war-card-radius', 'Radius', '1rem', [
      '0',
      '0.5rem',
      '1rem',
      '2rem',
    ]),
  ],
  attributes: { heading: 'Tokens' },
  markup: '<p slot="body">Quarterly report, ready to review.</p>',
  sourceAttributes: { heading: 'Tokens' },
  apply: (card, values) => {
    for (const [name, value] of Object.entries(values))
      if (String(value) !== '') card.style.setProperty(name, String(value));
  },
});
