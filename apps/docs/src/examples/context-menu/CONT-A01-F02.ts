import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A01-F02',
  'Long-press trigger for touch',
  'Press and hold for 700 ms; moving the finger cancels.',
  {
    attributes: [
      ['trigger', 'longpress'],
      ['press-delay', '700'],
    ],
  },
);
