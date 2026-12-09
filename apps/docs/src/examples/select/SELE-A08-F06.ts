import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F06',
  'Create on blur',
  'Leaving the field keeps what was typed.',
  {
    attributes: [
      ['creatable', true],
      ['create-on-blur', true],
    ],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
