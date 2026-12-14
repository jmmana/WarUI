import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A25-F11',
  'Screen reader announcement log',
  'announcementLog keeps every spoken message for review.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.label = 'Fruit';
    },
    actions: [
      [
        'Announce',
        (f) => {
          f.announceText('Apple selected');
          return { log: f.announcementLog.entries.map((e) => e.text) };
        },
      ],
      [
        'Clear',
        (f) => {
          f.announcementLog.clear();
          return { log: [] };
        },
      ],
    ],
  },
);
