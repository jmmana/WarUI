import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A09-F07',
  title: 'Mirrored directional icons',
  expectedBehavior:
    'The expand chevron keeps pointing to the collapsed or expanded state, and the layout mirrors with the direction.',
  controls: [choice('dir', 'Direction', 'rtl', ['ltr', 'rtl'])],
  attributes: { heading: 'Details', collapsible: '' },
  markup: '<p slot="body">Open and close the card in both directions.</p>',
});
