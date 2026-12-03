import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A03-F12',
  title: 'Disabled interaction while preserving readability',
  expectedBehavior:
    'Interaction is blocked, the text stays readable and selectable.',
  controls: [check('disabled', 'Disabled', true)],
  attributes: {
    heading: 'Expired offer',
    interactive: '',
    selectable: '',
    collapsible: '',
  },
  markup:
    '<p slot="body">Select and copy this text even while disabled. <a href="#more">More</a></p>',
});
