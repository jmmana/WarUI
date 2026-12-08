import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A09-F08',
  'Locale switching at run time',
  'Switching language while showing keeps state and reformats everything.',
  {
    setup: ({ s, log, button, show }) => {
      show();
      button('Change', () => {
        if (!s.next()) s.start();
      });
      button('Español', () => {
        s.locale = 'es';
      });
      button('English', () => {
        s.locale = 'en';
      });
      button('State', () => log(s.getState()));
    },
    code: "show();\nbutton('Change', () => { if (!s.next()) s.start(); });\nbutton('Espa\u00f1ol', () => { s.locale = 'es'; });\nbutton('English', () => { s.locale = 'en'; });\nbutton('State', () => log(s.getState()));",
  },
);
