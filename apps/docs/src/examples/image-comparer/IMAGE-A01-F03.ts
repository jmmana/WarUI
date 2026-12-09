import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A01-F03',
  'Side-by-side mode',
  'Both images side by side or stacked.',
  {
    attributes: [['mode', 'side']],
    setup: ({ s, button }) => {
      button('slider', () => {
        s.mode = 'slider';
      });
      button('side', () => {
        s.mode = 'side';
      });
      button('horizontal', () => {
        s.orientation = 'horizontal';
      });
      button('vertical', () => {
        s.orientation = 'vertical';
      });
    },
    code: "button('slider', () => { s.mode = 'slider'; });\nbutton('side', () => { s.mode = 'side'; });\nbutton('horizontal', () => { s.orientation = 'horizontal'; });\nbutton('vertical', () => { s.orientation = 'vertical'; });",
  },
);
