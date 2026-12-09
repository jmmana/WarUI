import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A03-F01',
  'Horizontal and vertical alignment',
  'Aligns items to start, centre, end or stretch inside cells and rows. Settings can be per item.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      for (const c of cells) c.dataset.span = '1';
      s.columns = 4;
      for (const j of ['start', 'center', 'end', 'stretch'])
        button(`justify ${j}`, () => {
          s.justify = j;
          log('justify-items ' + j);
        });
      for (const a of ['start', 'center', 'end', 'stretch'])
        button(`align ${a}`, () => {
          s.align = a;
          log('align-items ' + a);
        });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\nfor (const c of cells) c.dataset.span = '1';\ns.columns = 4;\nfor (const j of ['start', 'center', 'end', 'stretch']) button(`justify ${j}`, () => { s.justify = j; log('justify-items ' + j); });\nfor (const a of ['start', 'center', 'end', 'stretch']) button(`align ${a}`, () => { s.align = a; log('align-items ' + a); });",
  },
);
