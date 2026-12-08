import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A06-F04',
  'Enter and exit animations',
  'Scale in and out over 300 ms.',
  {
    attributes: [
      ['transition', 'scale'],
      ['duration', '300'],
    ],
  },
);
