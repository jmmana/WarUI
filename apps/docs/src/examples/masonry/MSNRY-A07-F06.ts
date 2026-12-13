import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A07-F06',
  'Locale-driven number and date formatting in items',
  'formatNumber and formatDate follow the locale, numbering system, time zone and calendar of the masonry.',
  {
    attributes: [['locale', 'de']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      const show = () =>
        log(
          `${s.formatNumber(1234567.891)} | ${s.formatDate(new Date(Date.UTC(2026, 11, 9)))}`,
        );
      show();
      button('Arabic', () => {
        s.locale = 'ar';
        show();
      });
      button('Japanese', () => {
        s.locale = 'ja';
        show();
      });
    },
    code: "await s.updateComplete;\ns.layout();\nconst show = () => log(`${s.formatNumber(1234567.891)} | ${s.formatDate(new Date(Date.UTC(2026, 11, 9)))}`);\nshow();\nbutton('Arabic', () => { s.locale = 'ar'; show(); });\nbutton('Japanese', () => { s.locale = 'ja'; show(); });",
  },
);
