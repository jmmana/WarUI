import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A07-F05',
    title: 'Data as text alternative',
    description:
      'Expose the full tip as readable text that matches the visual.',
    expectedBehavior:
      'Switch the visibility. The text form appears, stays assistive-only or is hidden, and always matches the tip.',
    controls: [
      choice('visibility', 'Text alternative', 'visible', [
        'hidden',
        'visible',
        'assistive',
      ]),
    ],
    render(target, { visibility }) {
      const { button, tip } = demo(target);
      tip(button('Revenue'), {
        title: 'Q3 revenue',
        content: 'Up 12 percent on Q2.',
        textAlternative:
          visibility === 'hidden' || visibility === 'assistive'
            ? visibility
            : 'visible',
        open: true,
      });
    },
  },
  '<button type="button">Revenue</button>',
  [
    ['text-alternative', 'visible'],
    ['title', 'Q3 revenue'],
    ['content', 'Up 12 percent on Q2.'],
  ],
);
