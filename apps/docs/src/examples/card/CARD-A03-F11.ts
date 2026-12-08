import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A03-F11',
  title: 'Focus-visible and keyboard-only indicators',
  expectedBehavior:
    'The ring appears when tabbing to the card but not when clicking it.',
  controls: [choice('focus-ring', 'Focus ring', 'auto', ['auto', 'always'])],
  attributes: { heading: 'Focusable', interactive: '' },
  markup: '<p slot="body">Press Tab to focus, or click.</p>',
});
