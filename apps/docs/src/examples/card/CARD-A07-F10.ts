import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A07-F10',
  title: 'Touch target size for interactive elements',
  expectedBehavior:
    'The card surface, the expand control and the actions keep at least the configured size.',
  controls: [
    choice('min-touch-target', 'Minimum (px)', '44', ['0', '32', '44', '56']),
  ],
  attributes: {
    heading: 'Compact',
    interactive: '',
    collapsible: '',
    favouritable: '',
  },
  markup: '<p slot="body">Body</p>',
});
