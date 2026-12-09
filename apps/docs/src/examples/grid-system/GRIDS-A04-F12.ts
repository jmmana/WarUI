import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A04-F12',
  'Analytics-free hooks',
  'Reports layout use to the host through events, while the library sends nothing. Payloads are plain.',
  {
    attributes: [
      ['reorderable', ''],
      ['resizable-cells', ''],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      button('Move', () => {
        s.move(0, 1);
        log(s.getStats());
      });
      button('Resize', () => {
        s.resizeCell('1', 5);
        log(s.getStats());
      });
      log('Counts stay on the page; nothing is sent anywhere.');
    },
    code: "await s.updateComplete;\nbutton('Move', () => { s.move(0, 1); log(s.getStats()); });\nbutton('Resize', () => { s.resizeCell('1', 5); log(s.getStats()); });\nlog('Counts stay on the page; nothing is sent anywhere.');",
  },
);
