import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A04-F02',
  'Primitive Lists (Strings and Numbers)',
  'Numbers and strings are options as they are.',
  {
    attributes: [
      ['label', 'Number'],
      ['placeholder', 'Pick a number'],
    ],
    options: [1, 2, 3, 5, 8],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
