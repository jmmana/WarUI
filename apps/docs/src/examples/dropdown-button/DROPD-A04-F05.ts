import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A04-F05',
  'Badges and counters on items',
  'Entries carry badges and locale-formatted counters.',
  {
    setup: ({ d }) => {
      d.items = [
        { id: 'inbox', label: 'Inbox', count: 1280 },
        { id: 'drafts', label: 'Drafts', count: 3 },
        { id: 'beta', label: 'Labs', badge: 'New' },
      ];
    },
    code: "d.items = [{ id: 'inbox', label: 'Inbox', count: 1280 }, { id: 'drafts', label: 'Drafts', count: 3 }, { id: 'beta', label: 'Labs', badge: 'New' }];",
  },
);
