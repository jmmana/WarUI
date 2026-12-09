import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A07-F05',
  'Screen-reader announcements',
  'Open and close are announced.',
  {
    attributes: [
      ['announce', 'polite'],
      ['searchable', true],
    ],
  },
);
