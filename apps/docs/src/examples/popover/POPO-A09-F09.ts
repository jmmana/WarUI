import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A09-F09',
  'Currency and unit localisation',
  'Symbols and placement follow the locale.',
  {
    attributes: [['close-on-outside', 'false']],
    setup: ({ pop, button }) => {
      pop.template = (_data, format) =>
        `${format.currency(1299.5, 'EUR')} - ${format.unit(42, 'kilometer')}`;
      for (const lang of ['en-GB', 'fr-FR', 'ja-JP'])
        button(lang, () => {
          pop.lang = lang;
          void pop.show();
        });
    },
    code: "pop.template = (_data, format) => `${format.currency(1299.5, 'EUR')} - ${format.unit(42, 'kilometer')}`;\nfor (const lang of ['en-GB', 'fr-FR', 'ja-JP']) button(lang, () => { pop.lang = lang; void pop.show(); });",
  },
);
