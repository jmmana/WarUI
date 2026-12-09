import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A01-F10',
  'Auto-play comparison',
  'The divider sweeps by itself until you take over.',
  {
    attributes: [
      ['autoplay', true],
      ['show-value', true],
    ],
    setup: ({ s, button }) => {
      button('Play', () => s.play());
      button('Pause', () => s.pause());
    },
    code: "button('Play', () => s.play());\nbutton('Pause', () => s.pause());",
  },
);
