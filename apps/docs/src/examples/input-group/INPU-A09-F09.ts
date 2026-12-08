import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A09-F09',
  'Currency and unit localisation',
  'Currencies and units show the right symbol and placement.',
  {
    attributes: [
      ['label', 'Distance'],
      ['locale', 'en-US'],
    ],
    setup: ({ g, button }) => {
      g.value = '42';
      g.unit = 'kilometer';
      for (const unit of ['kilometer', 'mile', 'kilogram'])
        button(unit, () => {
          g.currency = '';
          g.unit = unit;
        });
      for (const currency of ['EUR', 'JPY'])
        button(currency, () => (g.currency = currency));
    },
    code: "g.value = '42';\ng.unit = 'kilometer';\nfor (const unit of ['kilometer', 'mile', 'kilogram']) button(unit, () => { g.currency = ''; g.unit = unit; });\nfor (const currency of ['EUR', 'JPY']) button(currency, () => (g.currency = currency));",
  },
);
