import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A07-F12',
  'Vertical and complex scripts',
  'Supports labels in vertical writing modes and scripts with taller line heights or joined letters, adjusting spacing and clipping so text is never cut. Rotation of labels follows the writing mode.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Vertical writing mode', () => {
        s.writingMode = 'vertical-rl';
        log('writing-mode: vertical-rl');
      });
      button('Horizontal', () => {
        s.writingMode = 'horizontal-tb';
      });
      button('Line height 2', () => {
        s.lineHeight = 2;
      });
    },
    code: "button('Vertical writing mode', () => { s.writingMode = 'vertical-rl'; log('writing-mode: vertical-rl'); });\nbutton('Horizontal', () => { s.writingMode = 'horizontal-tb'; });\nbutton('Line height 2', () => { s.lineHeight = 2; });",
  },
);
