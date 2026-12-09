import { warGridSystemExample, slider } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A02-F07',
  'Stack on small screens',
  'Collapses to one column on small screens with a configurable threshold. Gaps adapt.',
  {
    attributes: [['stack-below', '600']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      slider(demo, 'Width %', 20, 100, 100, (n) => {
        s.style.inlineSize = `${n}%`;
        log(`${n}%: ${s.columnCount} column(s)`);
      });
      button('stackBelow 400', () => {
        s.stackBelow = 400;
      });
      button('stackBelow 600', () => {
        s.stackBelow = 600;
      });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\nslider(demo, 'Width %', 20, 100, 100, (n) => { s.style.inlineSize = `${n}%`; log(`${n}%: ${s.columnCount} column(s)`); });\nbutton('stackBelow 400', () => { s.stackBelow = 400; });\nbutton('stackBelow 600', () => { s.stackBelow = 600; });",
  },
);
