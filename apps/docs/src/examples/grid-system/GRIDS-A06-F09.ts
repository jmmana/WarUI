import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A06-F09',
  'Typography and number styling',
  'Controls fonts, sizes, weights and numeric style, such as tabular figures, for labels and values, with tokens for each role. Text never overlaps the graphic.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Font scale 1.25', () => {
        s.fontScale = 1.25;
        log('--_font-scale 1.25');
      });
      button('Line height 1.8', () => {
        s.lineHeight = 1.8;
      });
      button('Reset', () => {
        s.fontScale = null;
        s.lineHeight = null;
      });
    },
    code: "button('Font scale 1.25', () => { s.fontScale = 1.25; log('--_font-scale 1.25'); });\nbutton('Line height 1.8', () => { s.lineHeight = 1.8; });\nbutton('Reset', () => { s.fontScale = null; s.lineHeight = null; });",
  },
);
