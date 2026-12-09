import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A03-F06',
  'Equal height cells',
  'Stretches cells to equal heights in a row. Content can opt out.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      cells[0]!.style.minBlockSize = '7rem';
      button('Equal height', () => {
        s.equalHeight = true;
        s.align = '';
        log('cells in a row share one height');
      });
      button('Natural height', () => {
        s.equalHeight = false;
        s.align = '';
        log('cells keep their own height');
      });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\ncells[0]!.style.minBlockSize = '7rem';\nbutton('Equal height', () => { s.equalHeight = true; s.align = ''; log('cells in a row share one height'); });\nbutton('Natural height', () => { s.equalHeight = false; s.align = ''; log('cells keep their own height'); });",
  },
);
