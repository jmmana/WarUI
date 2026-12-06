import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A07-F09',
  title: 'Accessible expand and collapse controls',
  expectedBehavior:
    'The control is a named button with aria-expanded; Enter and Space toggle it.',
  controls: [check('expanded', 'Expanded', false)],
  attributes: { heading: 'Shipping', collapsible: '' },
  markup: '<p slot="body">Ships in two days.</p>',
});
