import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A01-F12',
  'Controlled and uncontrolled state',
  'In controlled mode the popover only asks to change; the host decides with the open property.',
  {
    attributes: [
      ['controlled', true],
      ['close-on-outside', 'false'],
    ],
    setup: ({ pop, button }) => {
      button('Host: toggle open', () => {
        pop.open = !pop.open;
      });
    },
    code: "button('Host: toggle open', () => { pop.open = !pop.open; });",
  },
);
