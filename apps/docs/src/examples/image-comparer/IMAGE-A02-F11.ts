import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A02-F11',
  'Colour and filter adjustments',
  'adjust applies the same filter to both images.',
  {
    setup: ({ s, button }) => {
      button('grayscale(1)', () => {
        s.adjust = 'grayscale(1)';
      });
      button('brightness(1.4)', () => {
        s.adjust = 'brightness(1.4)';
      });
      button('contrast(1.6)', () => {
        s.adjust = 'contrast(1.6)';
      });
      button('none', () => {
        s.adjust = '';
      });
    },
    code: "button('grayscale(1)', () => { s.adjust = 'grayscale(1)'; });\nbutton('brightness(1.4)', () => { s.adjust = 'brightness(1.4)'; });\nbutton('contrast(1.6)', () => { s.adjust = 'contrast(1.6)'; });\nbutton('none', () => { s.adjust = ''; });",
  },
);
