import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A07-F07',
  'Pointer-free alternatives',
  'Move with arrow keys on the header instead of dragging; close with a button instead of swiping.',
  {
    attributes: [
      ['movable', true],
      ['swipe-to-close', true],
      ['closable', true],
      ['heading', 'Move me'],
    ],
  },
);
