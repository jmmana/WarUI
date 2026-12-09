import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A03-F02',
  'Self alignment per item',
  'Overrides alignment for single items. Behaviour is documented.',
  {
    setup: async (demo) => {
      const { s, button } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      for (const c of cells) c.dataset.span = '1';
      s.columns = 4;
      s.align = 'start';
      cells[0]!.style.minBlockSize = '6rem';
      button('Cell 2 centered', () => {
        cells[1]!.dataset.alignSelf = 'center';
      });
      button('Cell 3 at the end', () => {
        cells[2]!.dataset.alignSelf = 'end';
      });
      button('Reset', () => {
        for (const c of cells) delete c.dataset.alignSelf;
      });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\nfor (const c of cells) c.dataset.span = '1';\ns.columns = 4; s.align = 'start';\ncells[0]!.style.minBlockSize = '6rem';\nbutton('Cell 2 centered', () => { cells[1]!.dataset.alignSelf = 'center'; });\nbutton('Cell 3 at the end', () => { cells[2]!.dataset.alignSelf = 'end'; });\nbutton('Reset', () => { for (const c of cells) delete c.dataset.alignSelf; });",
  },
);
