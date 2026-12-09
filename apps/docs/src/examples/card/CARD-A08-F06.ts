import { cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A08-F06',
  title: 'Elevation and shadow token mapping',
  expectedBehavior:
    'Every elevated card adopts the overridden shadow tokens; elevation 0 has no shadow.',
  controls: [
    choice(
      '--war-card-shadow-3',
      'Level 3 shadow',
      '0 10px 30px oklch(0 0 0 / 0.18)',
      [
        '0 10px 30px oklch(0 0 0 / 0.18)',
        '0 2px 4px oklch(0 0 0 / 0.5)',
        'none',
      ],
    ),
    choice('elevation', 'Elevation', '3', ['0', '1', '2', '3', '4', '5']),
  ],
  attributes: { heading: 'Shadows' },
  markup: '<p slot="body">Quarterly report, ready to review.</p>',
  sourceAttributes: { heading: 'Shadows', elevation: '3' },
  apply: (card, values) => {
    card.style.setProperty(
      '--war-card-shadow-3',
      String(values['--war-card-shadow-3']),
    );
    card.setAttribute('elevation', String(values.elevation));
  },
});
