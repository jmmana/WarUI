import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A01-F10',
  'Open delay and intentionality threshold',
  'Only holds longer than 900 ms open the menu.',
  {
    attributes: [
      ['trigger', 'longpress'],
      ['press-delay', '900'],
    ],
  },
);
