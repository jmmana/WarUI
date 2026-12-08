import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A07-F07',
  title: 'Screen-reader announcements for dynamic changes',
  expectedBehavior:
    'Expanding or selecting writes a localized message to the live region; bursts collapse into the last message.',
  controls: [
    choice('politeness', 'Politeness', 'polite', [
      'polite',
      'assertive',
      'off',
    ]),
    choice('announce-delay', 'Debounce (ms)', '250', ['0', '250', '1000']),
  ],
  attributes: { heading: 'Announced', collapsible: '', 'announce-changes': '' },
  markup: '<p slot="body">Details</p>',
});
