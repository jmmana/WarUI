import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A03-F08',
  title: 'Toggle favourite or bookmark state',
  expectedBehavior:
    'The control toggles a filled star and fires war-favourite-change.',
  controls: [
    check('favourited', 'Favourited', false),
    check('disabled', 'Disabled', false),
  ],
  attributes: { heading: 'Leather bag', favouritable: '' },
  markup: '<p slot="body">Hand stitched.</p>',
});
