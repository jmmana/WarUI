import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A02-F11',
  'Dock and sticky modes',
  'Drag the header, focus it and use the arrow keys, or dock the panel to a corner.',
  {
    attributes: [
      ['movable', true],
      ['closable', true],
      ['heading', 'Drag me'],
      ['close-on-outside', 'false'],
    ],
    setup: ({ pop, button }) => {
      button('Dock bottom end', () => {
        pop.dock = 'bottom-end';
        void pop.show().then(() => pop.reposition());
      });
      button('Float', () => {
        pop.dock = 'none';
        void pop.show().then(() => pop.reposition());
      });
    },
    code: "button('Dock bottom end', () => { pop.dock = 'bottom-end'; void pop.show().then(() => pop.reposition()); });\nbutton('Float', () => { pop.dock = 'none'; void pop.show().then(() => pop.reposition()); });",
  },
);
