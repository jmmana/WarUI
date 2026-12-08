import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A04-F12',
  'Pointer-free alternatives',
  'Everything works from the keyboard: Enter opens, Shift+F10 is the long press, arrows move the panel, Escape closes.',
  {
    attributes: [
      ['trigger', 'click longpress'],
      ['movable', true],
      ['closable', true],
      ['heading', 'Keyboard only'],
    ],
  },
);
