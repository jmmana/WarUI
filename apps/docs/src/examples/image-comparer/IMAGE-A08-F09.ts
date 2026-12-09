import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A08-F09',
  'Typography and number styling',
  'Fonts and numeric style come from the page and from number-format.',
  {
    setup: ({ s, button }) => {
      button('Serif', () => {
        s.style.fontFamily = 'Georgia, serif';
        s.lineHeight = 1.8;
      });
      button('Mono', () => {
        s.style.fontFamily = 'monospace';
        s.lineHeight = null;
      });
    },
    code: "button('Serif', () => { s.style.fontFamily = 'Georgia, serif'; s.lineHeight = 1.8; });\nbutton('Mono', () => { s.style.fontFamily = 'monospace'; s.lineHeight = null; });",
  },
);
