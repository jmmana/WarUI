import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A07-F04',
  'Screen-reader announcements',
  'Each change adds a live-region message.',
  {
    attributes: [
      ['announce', 'polite'],
      ['heading', 'Cart'],
    ],
  },
);
