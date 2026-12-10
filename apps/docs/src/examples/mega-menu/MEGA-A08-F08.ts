import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A08-F08',
  'Colour scales and categorical palettes',
  'Provides sequential, diverging and categorical palettes that are readable in colour-blind modes and in both themes, with a way to define custom ones and preview them on the the menu items and panels.',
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
