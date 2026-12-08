import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A09-F09',
  'Currency and unit localisation',
  'Currencies and units are written in the locale form.',
  {
    setup: ({ s, log, button }) => {
      button('Euro, de-DE', () => {
        s.locale = 'de-DE';
        s.currency = 'EUR';
        log(s.format(1234.5));
      });
      button('Kilometres', () => {
        s.currency = '';
        s.unit = 'kilometer';
        s.unitSystem = 'metric';
        log(s.format(42));
      });
      button('Miles', () => {
        s.currency = '';
        s.unit = 'kilometer';
        s.unitSystem = 'imperial';
        log(s.format(42));
      });
    },
    code: "button('Euro, de-DE', () => { s.locale = 'de-DE'; s.currency = 'EUR'; log(s.format(1234.5)); });\nbutton('Kilometres', () => { s.currency = ''; s.unit = 'kilometer'; s.unitSystem = 'metric'; log(s.format(42)); });\nbutton('Miles', () => { s.currency = ''; s.unit = 'kilometer'; s.unitSystem = 'imperial'; log(s.format(42)); });",
  },
);
