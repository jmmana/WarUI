import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A07-F11',
  'Pseudo-locale and layout testing',
  'Offers a test locale that lengthens text, mirrors layout and marks untranslated strings, so teams find clipping and hard-coded text before real translations exist. It can be toggled in the example.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Pseudo-locale on', () => {
        s.pseudoLocale = true;
        log(s.text('kitEmpty'));
      });
      button('Off', () => {
        s.pseudoLocale = false;
        log(s.text('kitEmpty'));
      });
    },
    code: "button('Pseudo-locale on', () => { s.pseudoLocale = true; log(s.text('kitEmpty')); });\nbutton('Off', () => { s.pseudoLocale = false; log(s.text('kitEmpty')); });",
  },
);
