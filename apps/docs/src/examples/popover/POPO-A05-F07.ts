import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A05-F07',
  'Color, date and value pickers',
  'Pick a value; it is reported with war-change.',
  {
    attributes: [
      ['picker', 'date'],
      ['heading', 'Due date'],
    ],
  },
);
