import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A09-F03',
  'Locale number formatting',
  'Numbers follow the locale and number format.',
  {
    attributes: [
      ['label', 'Population'],
      ['show-count', true],
    ],
    setup: ({ s, button }) => {
      s.items = [
        { value: 'b', text: 'Bogota', amount: 7968095 },
        { value: 'l', text: 'Lima', amount: 10092000 },
      ];
      for (const locale of ['en-US', 'de-DE', 'en-IN'])
        button(locale, () => {
          s.locale = locale;
        });
      button('Two decimals', () => {
        s.numberFormat = { minimumFractionDigits: 2 };
      });
    },
    code: "s.items = [{ value: 'b', text: 'Bogota', amount: 7968095 }, { value: 'l', text: 'Lima', amount: 10092000 }];\nfor (const locale of ['en-US', 'de-DE', 'en-IN']) button(locale, () => { s.locale = locale; });\nbutton('Two decimals', () => { s.numberFormat = { minimumFractionDigits: 2 }; });",
  },
);
