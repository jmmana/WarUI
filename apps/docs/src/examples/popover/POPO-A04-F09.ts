import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A04-F09',
  'Touch dismissal and gestures',
  'Drag the header downwards to close. Buttons are at least 44 px.',
  {
    attributes: [
      ['swipe-to-close', true],
      ['closable', true],
      ['heading', 'Swipe down'],
    ],
    setup: ({ pop }) => {
      pop.style.setProperty('--war-popover-target-size', '44px');
    },
    code: "pop.style.setProperty('--war-popover-target-size', '44px');",
  },
);
