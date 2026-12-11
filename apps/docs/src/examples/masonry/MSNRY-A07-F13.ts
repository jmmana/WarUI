import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A07-F13',
  'IANA time-zone and calendar awareness',
  'timeZone and calendar change how formatDate shows the same instant.',
  {
    attributes: [
      ['locale', 'en'],
      ['time-zone', 'Asia/Tokyo'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      const at = new Date(Date.UTC(2026, 11, 9, 23, 30));
      const show = () =>
        log(s.formatDate(at, { dateStyle: 'full', timeStyle: 'short' }));
      show();
      button('New York', () => {
        s.timeZone = 'America/New_York';
        show();
      });
      button('Buddhist calendar', () => {
        s.calendar = 'buddhist';
        show();
      });
    },
    code: "await s.updateComplete;\ns.layout();\nconst at = new Date(Date.UTC(2026, 11, 9, 23, 30));\nconst show = () => log(s.formatDate(at, { dateStyle: 'full', timeStyle: 'short' }));\nshow();\nbutton('New York', () => { s.timeZone = 'America/New_York'; show(); });\nbutton('Buddhist calendar', () => { s.calendar = 'buddhist'; show(); });",
  },
);
