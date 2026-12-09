import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A02-F04',
  'Manual alignment',
  'Nudge and scale the second image to line it up.',
  {
    attributes: [['mode', 'overlay']],
    setup: ({ s, button }) => {
      button('Right 10', () => {
        s.offsetX += 10;
      });
      button('Down 10', () => {
        s.offsetY += 10;
      });
      button('Scale 1.1', () => {
        s.scale = 1.1;
      });
      button('Reset', () => {
        s.offsetX = s.offsetY = 0;
        s.scale = 1;
      });
    },
    code: "button('Right 10', () => { s.offsetX += 10; });\nbutton('Down 10', () => { s.offsetY += 10; });\nbutton('Scale 1.1', () => { s.scale = 1.1; });\nbutton('Reset', () => { s.offsetX = s.offsetY = 0; s.scale = 1; });",
  },
);
