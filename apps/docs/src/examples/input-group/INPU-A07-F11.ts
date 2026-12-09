import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A07-F11',
  'Touch and magnification',
  'Larger touch targets keep the layout usable.',
  {
    attributes: [
      ['label', 'Amount'],
      ['steppers', true],
      ['clearable', true],
      ['size', 'sm'],
    ],
    setup: ({ g, button }) => {
      button('Touch targets', () => (g.touchTargets = !g.touchTargets));
      button('Zoom text 200%', () => (g.fontScale = g.fontScale === 1 ? 2 : 1));
    },
    code: "button('Touch targets', () => (g.touchTargets = !g.touchTargets));\nbutton('Zoom text 200%', () => (g.fontScale = g.fontScale === 1 ? 2 : 1));",
  },
);
