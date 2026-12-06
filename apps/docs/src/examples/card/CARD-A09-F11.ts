import { cardExample, check } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A09-F11',
  title: 'IME composition safety',
  expectedBehavior:
    'While an IME composition is active, focus moves and visibility changes wait; they run on compositionend.',
  controls: [check('roving-tabindex', 'Roving focus', true)],
  attributes: { heading: 'Filter', interactive: '' },
  markup:
    '<p slot="body">Type with an IME in the page; arrow keys move focus only after compositionend.</p>',
});
