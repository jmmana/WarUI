import { cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A08-F09',
  title: 'Semantic versus component token layers',
  expectedBehavior:
    'The card follows the application semantic tokens mapped through tokenMap.',
  controls: [choice('palette', 'App palette', 'ocean', ['ocean', 'sand'])],
  attributes: { heading: 'Token map' },
  markup: '<p slot="body">Quarterly report, ready to review.</p>',
  sourceAttributes: { heading: 'Token map' },
  apply: (card, values) => {
    const palettes: Record<string, Record<string, string>> = {
      ocean: {
        '--app-surface': 'var(--war-color-info-container)',
        '--app-border': 'var(--war-color-info)',
      },
      sand: {
        '--app-surface': 'var(--war-color-warning-container)',
        '--app-border': 'var(--war-color-warning)',
      },
    };
    for (const [name, value] of Object.entries(
      palettes[String(values.palette)] ?? {},
    ))
      card.style.setProperty(name, value);
    (card as HTMLElement & { tokenMap?: Record<string, string> }).tokenMap = {
      surface: '--app-surface',
      border: '--app-border',
    };
  },
});
