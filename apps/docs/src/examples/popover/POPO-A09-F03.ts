import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A09-F03',
  'Locale number formatting',
  'The template formats numbers for the current language.',
  {
    attributes: [['close-on-outside', 'false']],
    setup: ({ pop, button }) => {
      pop.template = (_data, format) =>
        `${format.number(1234567.891)} and ${format.number(0.42, { style: 'percent' })}`;
      for (const lang of ['en-US', 'de-DE', 'en-IN'])
        button(lang, () => {
          pop.lang = lang;
          void pop.show();
        });
    },
    code: "pop.template = (_data, format) => `${format.number(1234567.891)} and ${format.number(0.42, { style: 'percent' })}`;\nfor (const lang of ['en-US', 'de-DE', 'en-IN']) button(lang, () => { pop.lang = lang; void pop.show(); });",
  },
);
