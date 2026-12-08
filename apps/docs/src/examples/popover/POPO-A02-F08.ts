import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A02-F08',
  'Offset and alignment fine tuning',
  'Change the distance from the anchor and the slide along it.',
  {
    attributes: [
      ['placement', 'bottom-start'],
      ['arrow', true],
    ],
    setup: ({ pop, button }) => {
      button('offset 24', () => {
        pop.offset = 24;
        void pop.show();
      });
      button('align offset 40', () => {
        pop.alignOffset = 40;
        void pop.show();
      });
      button('reset', () => {
        pop.offset = 8;
        pop.alignOffset = 0;
        void pop.show();
      });
    },
    code: "button('offset 24', () => { pop.offset = 24; void pop.show(); });\nbutton('align offset 40', () => { pop.alignOffset = 40; void pop.show(); });\nbutton('reset', () => { pop.offset = 8; pop.alignOffset = 0; void pop.show(); });",
  },
);
