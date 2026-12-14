import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A02-F10',
  'Print layout',
  'A dedicated column count applies when the page is printed.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.printColumns = 2;
      log(`print-columns = ${s.printColumns}; the screen layout is unchanged`);
      button('Print preview columns: 1', () => {
        s.printColumns = 1;
        log('print-columns = 1');
      });
      button('Print preview columns: 3', () => {
        s.printColumns = 3;
        log('print-columns = 3');
      });
    },
    code: "await s.updateComplete;\ns.printColumns = 2;\nlog(`print-columns = ${s.printColumns}; the screen layout is unchanged`);\nbutton('Print preview columns: 1', () => { s.printColumns = 1; log('print-columns = 1'); });\nbutton('Print preview columns: 3', () => { s.printColumns = 3; log('print-columns = 3'); });",
  },
);
