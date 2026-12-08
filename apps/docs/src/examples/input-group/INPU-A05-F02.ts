import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A05-F02',
  'Phone number field',
  'Formatting and validation follow the country; the value is E.164.',
  {
    attributes: [
      ['label', 'Phone'],
      ['pattern', 'phone'],
      ['default-country', 'CO'],
    ],
    setup: ({ g, log }) => {
      g.addEventListener('war-change', () => {
        g.validate();
        log(`E.164 ${g.value}`);
      });
    },
    code: "g.addEventListener('war-change', () => { g.validate(); log(`E.164 ${g.value}`); });",
  },
);
