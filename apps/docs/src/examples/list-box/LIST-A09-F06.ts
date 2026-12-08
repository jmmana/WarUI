import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A09-F06',
  'Numbering systems and digits',
  'Digits change with the numbering system while values stay plain.',
  {
    attributes: [
      ['label', 'Digits'],
      ['preset', 'ranking'],
      ['show-count', true],
      ['value', 'apple'],
    ],
    setup: ({ s, log, button }) => {
      for (const system of ['latn', 'arab', 'thai'])
        button(system, () => {
          s.numberingSystem = system;
        });
      button('Value', () => log(s.value));
    },
    code: "for (const system of ['latn', 'arab', 'thai']) button(system, () => { s.numberingSystem = system; });\nbutton('Value', () => log(s.value));",
  },
);
