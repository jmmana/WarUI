import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A07-F10',
    title: 'Reduced motion',
    description: 'Honour the system preference and override it manually.',
    expectedBehavior:
      'Choose a preference. With reduce the tip appears instantly, with full it animates, with auto it follows the system.',
    controls: [
      choice('preference', 'Motion', 'auto', ['auto', 'reduce', 'full']),
    ],
    render(target, { preference }) {
      const { button, tip } = demo(target);
      tip(button('Animate'), {
        content: 'Appears with a fade unless motion is reduced.',
        animation: 'fade',
        duration: 400,
        motion:
          preference === 'reduce' || preference === 'full'
            ? preference
            : 'auto',
      });
    },
  },
  '<button type="button">Animate</button>',
  [
    ['animation', 'fade'],
    ['motion', 'reduce'],
    ['content', 'Appears with a fade unless motion is reduced.'],
  ],
);
