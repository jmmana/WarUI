import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A03-F10',
  'Reduced-data and low-bandwidth adaptation',
  'dataSaver turns animation off when the connection or the user asks for less data.',
  {
    attributes: [
      ['animated', ''],
      ['data-saver', 'auto'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      log(`dataSaving=${s.dataSaving}`);
      button('Force on', () => {
        s.dataSaver = 'on';
        log(`dataSaving=${s.dataSaving}`);
      });
      button('Force off', () => {
        s.dataSaver = 'off';
        log(`dataSaving=${s.dataSaving}`);
      });
    },
    code: "await s.updateComplete;\ns.layout();\nlog(`dataSaving=${s.dataSaving}`);\nbutton('Force on', () => { s.dataSaver = 'on'; log(`dataSaving=${s.dataSaving}`); });\nbutton('Force off', () => { s.dataSaver = 'off'; log(`dataSaving=${s.dataSaving}`); });",
  },
);
