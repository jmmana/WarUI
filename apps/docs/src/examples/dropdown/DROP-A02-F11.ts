import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A02-F11',
  'Badges, counters and status',
  'Badges on items and on the trigger.',
  {
    attributes: [['trigger-badge', '2']],
    setup: ({ drop, button }) => {
      drop.items = [
        { id: 'in', label: 'Inbox', badge: '2' },
        { id: 'sp', label: 'Spam', badge: '14' },
      ];
      button('New mail', () => {
        drop.triggerBadge = String(Number(drop.triggerBadge) + 1);
      });
    },
    code: "drop.items = [{ id: 'in', label: 'Inbox', badge: '2' }, { id: 'sp', label: 'Spam', badge: '14' }];\nbutton('New mail', () => { drop.triggerBadge = String(Number(drop.triggerBadge) + 1); });",
  },
);
