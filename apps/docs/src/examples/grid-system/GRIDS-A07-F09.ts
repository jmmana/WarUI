import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A07-F09',
  'Currency and unit localisation',
  "Shows currencies, measurement units and percentages in the locale's form, with a way to set the currency or unit explicitly for the the rows, columns and breakpoints, and supports unit conversion hint",
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('USD', () => {
        s.currency = 'USD';
        s.unit = '';
        log(s.format(1234.5));
      });
      button('EUR in German', () => {
        s.currency = 'EUR';
        s.locale = 'de-DE';
        log(s.format(1234.5));
      });
      button('Kilometers, imperial', () => {
        s.currency = '';
        s.unit = 'kilometer';
        s.unitSystem = 'imperial';
        log(s.format(10));
      });
    },
    code: "button('USD', () => { s.currency = 'USD'; s.unit = ''; log(s.format(1234.5)); });\nbutton('EUR in German', () => { s.currency = 'EUR'; s.locale = 'de-DE'; log(s.format(1234.5)); });\nbutton('Kilometers, imperial', () => { s.currency = ''; s.unit = 'kilometer'; s.unitSystem = 'imperial'; log(s.format(10)); });",
  },
);
