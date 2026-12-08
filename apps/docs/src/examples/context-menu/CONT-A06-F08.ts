import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A06-F08',
  'Confirmation step for destructive actions',
  'Choose Delete twice to run it.',
  {
    attributes: [
      ['confirm-destructive', true],
      ['confirm-label', 'Choose again to delete'],
    ],
  },
);
