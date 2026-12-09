import { warGridSystemExample, placed } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A01-F05',
  'Row definitions and auto rows',
  'Defines explicit row heights or lets rows size to content with min and max. Rows can repeat.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      button('Rows 80px 120px', () => {
        s.rows = '80px 120px';
        s.autoRows = '';
        log(placed(s).slice(0, 100));
      });
      button('Auto rows 4rem', () => {
        s.rows = '';
        s.autoRows = '4rem';
        log('auto rows 4rem');
      });
      button('Reset', () => {
        s.rows = '';
        s.autoRows = '';
      });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\nbutton('Rows 80px 120px', () => { s.rows = '80px 120px'; s.autoRows = ''; log(placed(s).slice(0, 100)); });\nbutton('Auto rows 4rem', () => { s.rows = ''; s.autoRows = '4rem'; log('auto rows 4rem'); });\nbutton('Reset', () => { s.rows = ''; s.autoRows = ''; });",
  },
);
