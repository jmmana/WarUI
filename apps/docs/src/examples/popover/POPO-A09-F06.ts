import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A09-F06',
  'Numbering systems and digits',
  'Digits change while the data stays a plain number.',
  {
    attributes: [['close-on-outside', 'false']],
    setup: ({ pop, button }) => {
      pop.template = (data, format) => format.number(data as number);
      pop.data = 9876543;
      for (const system of ['latn', 'arab', 'thai', 'deva'])
        button(system, () => {
          pop.numberingSystem = system;
          void pop.show();
        });
    },
    code: "pop.template = (data, format) => format.number(data as number);\npop.data = 9876543;\nfor (const system of ['latn', 'arab', 'thai', 'deva']) button(system, () => { pop.numberingSystem = system; void pop.show(); });",
  },
);
