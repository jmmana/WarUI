import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A09-F06',
  'Numbering systems and digits',
  'Digits follow the numbering system while the value stays plain.',
  {
    attributes: [
      ['label', 'Amount'],
      ['pattern', 'currency'],
      ['locale', 'en-US'],
    ],
    setup: ({ g, log, button }) => {
      g.values = { amount: '2026' };
      for (const system of ['latn', 'arab', 'deva'])
        button(system, () => {
          g.numberingSystem = system;
          log(`value ${g.values.amount}`);
        });
    },
    code: "g.values = { amount: '2026' };\nfor (const system of ['latn', 'arab', 'deva']) button(system, () => { g.numberingSystem = system; log(`value ${g.values.amount}`); });",
  },
);
