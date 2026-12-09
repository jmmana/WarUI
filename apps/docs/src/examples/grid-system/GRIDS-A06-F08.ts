import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A06-F08',
  'Colour scales and categorical palettes',
  'Provides sequential, diverging and categorical palettes that are readable in colour-blind modes and in both themes, with a way to define custom ones and preview them on the the rows, columns and break',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const p of ['okabe-ito', 'blues', 'orange-blue'])
        button(p, () => {
          s.palette = p;
          log(p + ': ' + s.swatches(5).join(' '));
        });
    },
    code: "for (const p of ['okabe-ito', 'blues', 'orange-blue']) button(p, () => { s.palette = p; log(p + ': ' + s.swatches(5).join(' ')); });",
  },
);
