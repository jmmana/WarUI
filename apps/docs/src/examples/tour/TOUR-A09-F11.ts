import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A09-F11',
  'Pseudo-locale and layout testing',
  'A pseudo-locale lengthens and marks built-in text to find clipping.',
  {
    setup: ({ s, log, button, show }) => {
      show();
      button('Toggle pseudo-locale', () => {
        s.pseudoLocale = !s.pseudoLocale;
        log(s.text('kitRetry'));
      });
    },
    code: "show();\nbutton('Toggle pseudo-locale', () => { s.pseudoLocale = !s.pseudoLocale; log(s.text('kitRetry')); });",
  },
);
