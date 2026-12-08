import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A09-F08',
  'Locale switching at run time',
  'Texts, direction and formats change while the popover stays open.',
  {
    attributes: [
      ['variant', 'confirm'],
      ['close-on-outside', 'false'],
    ],
    setup: ({ pop, button }) => {
      pop.template = (_data, format) => format.date(Date.now());
      for (const [lang, dir] of [
        ['en', 'ltr'],
        ['es', 'ltr'],
        ['ar', 'rtl'],
      ] as const)
        button(lang, () => {
          pop.lang = lang;
          pop.setAttribute('dir', dir);
          void pop.show();
        });
    },
    code: "pop.template = (_data, format) => format.date(Date.now());\nfor (const [lang, dir] of [['en', 'ltr'], ['es', 'ltr'], ['ar', 'rtl']] as const)\n  button(lang, () => { pop.lang = lang; pop.setAttribute('dir', dir); void pop.show(); });",
  },
);
