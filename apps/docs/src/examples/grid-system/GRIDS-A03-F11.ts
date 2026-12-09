import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A03-F11',
  'Alignment to baseline',
  'Aligns text baselines across cells for tidy rows. Mode is optional.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      for (const c of cells) c.dataset.span = '1';
      s.columns = 4;
      cells[0]!.style.fontSize = '2rem';
      cells[1]!.style.fontSize = '0.8rem';
      cells[2]!.style.fontSize = '1.4rem';
      button('Align start', () => {
        s.align = 'start';
      });
      button('Align baseline', () => {
        s.align = 'baseline';
        log('text baselines line up across the row');
      });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\nfor (const c of cells) c.dataset.span = '1';\ns.columns = 4;\ncells[0]!.style.fontSize = '2rem'; cells[1]!.style.fontSize = '0.8rem'; cells[2]!.style.fontSize = '1.4rem';\nbutton('Align start', () => { s.align = 'start'; });\nbutton('Align baseline', () => { s.align = 'baseline'; log('text baselines line up across the row'); });",
  },
);
