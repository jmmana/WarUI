import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A09-F09',
  'Currency and unit localisation',
  'format() writes currency and units, converting kilometres for imperial.',
  {
    setup: ({ s, log, button }) => {
      const pane = s.lastElementChild!;
      button('Euro', () => {
        s.currency = 'EUR';
        s.locale = 'de';
        pane.textContent = s.format(1234.5);
        log(pane.textContent);
      });
      button('Miles', () => {
        s.currency = '';
        s.locale = 'en';
        s.unit = 'kilometer';
        s.unitSystem = 'imperial';
        pane.textContent = s.format(100);
        log(pane.textContent);
      });
    },
    code: "const pane = s.lastElementChild!;\nbutton('Euro', () => { s.currency = 'EUR'; s.locale = 'de'; pane.textContent = s.format(1234.5); log(pane.textContent); });\nbutton('Miles', () => { s.currency = ''; s.locale = 'en'; s.unit = 'kilometer'; s.unitSystem = 'imperial'; pane.textContent = s.format(100); log(pane.textContent); });",
  },
);
