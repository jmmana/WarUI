import { cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A08-F07',
  title: 'Motion and duration tokens',
  expectedBehavior:
    'Hover and elevation transitions follow the duration and easing; reduced motion still wins.',
  controls: [
    choice('--war-card-duration', 'Duration', '0.6s', [
      '0s',
      '0.15s',
      '0.6s',
      '1.2s',
    ]),
    choice('--war-card-easing', 'Easing', 'ease-in-out', [
      'ease',
      'linear',
      'ease-in-out',
      'cubic-bezier(0.2, 0, 0, 1)',
    ]),
  ],
  attributes: {
    heading: 'Motion',
    interactive: '',
    'hover-elevation': '4',
    elevation: '1',
  },
  markup: '<p slot="body">Quarterly report, ready to review.</p>',
  sourceAttributes: { heading: 'Motion', interactive: '', 'hover-elevation': '4', elevation: '1' },
  apply: (card, values) => {
    for (const [name, value] of Object.entries(values))
      if (String(value) !== '') card.style.setProperty(name, String(value));
  },
});
