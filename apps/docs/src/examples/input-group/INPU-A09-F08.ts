import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A09-F08',
  'Locale switching at run time',
  'Switching locale at run time keeps the entered value.',
  {
    attributes: [
      ['label', 'Amount'],
      ['pattern', 'currency'],
      ['locale', 'en-US'],
      ['clearable', true],
    ],
    setup: ({ g, button }) => {
      g.values = { amount: '99.9' };
      for (const locale of ['en-US', 'es-ES', 'ar-EG'])
        button(locale, () => {
          g.locale = locale;
          g.dir = locale.startsWith('ar') ? 'rtl' : 'ltr';
        });
    },
    code: "g.values = { amount: '99.9' };\nfor (const locale of ['en-US', 'es-ES', 'ar-EG']) button(locale, () => { g.locale = locale; g.dir = locale.startsWith('ar') ? 'rtl' : 'ltr'; });",
  },
);
