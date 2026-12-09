import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A09-F10',
  'Locale-aware sorting and labels',
  'The same names sort differently in German and Swedish.',
  {
    attributes: [['close-on-outside', 'false']],
    setup: ({ pop, button }) => {
      pop.template = (_data, format) =>
        format.list(format.sort(['Zoe', 'Ärna', 'Adam']));
      for (const lang of ['de', 'sv'])
        button(lang, () => {
          pop.lang = lang;
          void pop.show();
        });
    },
    code: "pop.template = (_data, format) => format.list(format.sort(['Zoe', 'Ärna', 'Adam']));\nfor (const lang of ['de', 'sv']) button(lang, () => { pop.lang = lang; void pop.show(); });",
  },
);
