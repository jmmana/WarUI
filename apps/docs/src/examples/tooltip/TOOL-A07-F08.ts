import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A07-F08',
    title: 'Tooltips and hover content',
    description:
      'Show details on focus and hover, dismiss them with Escape and keep them open under the pointer.',
    expectedBehavior:
      'Choose a trigger. Details appear on focus and hover, Escape dismisses them and moving onto the tip keeps it open.',
    controls: [
      choice('trigger', 'Trigger', 'hover focus', [
        'hover focus',
        'focus',
        'hover',
      ]),
    ],
    render(target, { trigger }) {
      const { button, tip } = demo(target);
      tip(button('Help'), {
        content: 'Escape closes this tip and hovering it keeps it open.',
        trigger: String(trigger),
      });
    },
  },
  '<button type="button">Help</button>',
  [
    ['trigger', 'hover focus'],
    ['content', 'Escape closes this tip and hovering it keeps it open.'],
  ],
);
