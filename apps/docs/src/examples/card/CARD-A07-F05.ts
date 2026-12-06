import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A07-F05',
  title: 'High-contrast and forced-colors support',
  expectedBehavior:
    'Borders, the selected state and the focus ring use system colours; elevation turns into a stronger border.',
  controls: [
    choice('forced-colors', 'Forced colors', 'on', ['auto', 'on', 'off']),
    check('interactive', 'Focusable', true),
  ],
  attributes: { heading: 'Forced colors', elevation: '3', selectable: '' },
  markup: '',
});
