import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A09-F03',
  title: 'Translatable built-in strings',
  expectedBehavior:
    'The accessible names of the built-in controls follow the language of the card and change at runtime.',
  controls: [choice('lang', 'Language', 'es', ['en', 'es'])],
  attributes: { heading: 'FAQ', collapsible: '' },
  markup: '<p slot="body">The toggle is named in the chosen language.</p>',
});
