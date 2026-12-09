import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A09-F08',
  'Locale switching at run time',
  'Switching locale changes texts and formats and keeps the selection.',
  {
    attributes: [
      ['label', 'Run-time switch'],
      ['multiple', true],
      ['value', 'apple'],
      ['summary', true],
      ['select-all', true],
    ],
    setup: ({ s, log, button }) => {
      for (const locale of ['en', 'es'])
        button(locale, () => {
          s.locale = locale;
          s.dir = 'ltr';
        });
      button('Value', () => log(s.value));
    },
    code: "for (const locale of ['en', 'es']) button(locale, () => { s.locale = locale; s.dir = 'ltr'; });\nbutton('Value', () => log(s.value));",
  },
);
