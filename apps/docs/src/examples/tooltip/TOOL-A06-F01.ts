import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A06-F01',
    title: 'Sizes and density',
    description:
      'Change text size and spacing while respecting the page’s font scale.',
    expectedBehavior:
      'Choose a size and turn on compact spacing. The bubble changes size while the same text stays readable.',
    controls: [
      choice('size', 'Size', 'medium', ['small', 'medium', 'large']),
      check('compact', 'Compact spacing'),
    ],
    render(target, { size, compact }) {
      const { button, tip } = demo(target);
      tip(button('Export report'), {
        size: size === 'small' || size === 'large' ? size : 'medium',
        density: compact === true ? 'compact' : 'normal',
        content: 'Exports every visible row.',
        open: true,
      });
    },
  },
  '<button type="button">Export report</button>',
  [
    ['size', 'large'],
    ['density', 'compact'],
    ['content', 'Exports every visible row.'],
  ],
);
