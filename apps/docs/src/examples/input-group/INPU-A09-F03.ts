import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A09-F03',
  'Locale number formatting',
  'Amounts format with the locale.',
  {
    attributes: [
      ['label', 'Amount'],
      ['pattern', 'currency'],
      ['locale', 'en-US'],
    ],
    setup: ({ g, button }) => {
      g.values = { amount: '1234567.8' };
      for (const locale of ['en-US', 'de-DE', 'en-IN'])
        button(locale, () => (g.locale = locale));
    },
    code: "g.values = { amount: '1234567.8' };\nfor (const locale of ['en-US', 'de-DE', 'en-IN']) button(locale, () => (g.locale = locale));",
  },
);
