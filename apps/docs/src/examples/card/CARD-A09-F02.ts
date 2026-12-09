import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A09-F02',
  title: 'Logical properties for spacing',
  expectedBehavior:
    'The accent strip, padding and gaps use logical properties, so one stylesheet serves both directions.',
  controls: [
    choice('dir', 'Direction', 'rtl', ['ltr', 'rtl']),
    choice('accent-position', 'Accent edge', 'start', [
      'start',
      'end',
      'top',
      'bottom',
    ]),
  ],
  attributes: { heading: 'Spacing', accent: 'success' },
  markup:
    '<p slot="body">Inspect the computed styles while switching direction.</p>',
});
