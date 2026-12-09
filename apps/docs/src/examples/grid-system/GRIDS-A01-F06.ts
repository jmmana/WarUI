import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A01-F06',
  'Gutters and gaps',
  'Sets row and column gaps independently with tokens. Gaps can respond to breakpoints.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      for (const g of ['0', '0.25rem', '1rem', '3rem'])
        button(`gap ${g}`, () => {
          s.gap = g;
          s.rowGap = '';
          s.columnGap = '';
          log('gap ' + g);
        });
      button('row 2rem, column 0.25rem', () => {
        s.rowGap = '2rem';
        s.columnGap = '0.25rem';
      });
    },
    code: "await s.updateComplete;\nfor (const g of ['0', '0.25rem', '1rem', '3rem']) button(`gap ${g}`, () => { s.gap = g; s.rowGap = ''; s.columnGap = ''; log('gap ' + g); });\nbutton('row 2rem, column 0.25rem', () => { s.rowGap = '2rem'; s.columnGap = '0.25rem'; });",
  },
);
