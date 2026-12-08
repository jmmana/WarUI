import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A05-F04',
  'Product update announcements',
  "What's-new entries have an unread badge on the help button and a history.",
  {
    setup: ({ s, log, button }) => {
      s.announcements = [
        {
          id: 'v2',
          title: 'Dark mode',
          text: 'Switch in settings.',
          date: '2027-05-02',
        },
        {
          id: 'v1',
          title: 'Export',
          text: 'Download as CSV.',
          date: '2027-03-10',
        },
      ];
      button('Unread count', () => log(`${s.unread} unread`));
    },
    code: "s.announcements = [{ id: 'v2', title: 'Dark mode', text: 'Switch in settings.', date: '2027-05-02' }, { id: 'v1', title: 'Export', text: 'Download as CSV.', date: '2027-03-10' }];\nbutton('Unread count', () => log(`${s.unread} unread`));",
  },
);
