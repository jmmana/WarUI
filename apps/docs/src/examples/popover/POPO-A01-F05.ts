import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A01-F05',
  'Long press and context triggers',
  'Hold the button, right click it, or press Shift+F10.',
  {
    attributes: [
      ['trigger', 'longpress contextmenu'],
      ['press-delay', '500'],
    ],
  },
);
