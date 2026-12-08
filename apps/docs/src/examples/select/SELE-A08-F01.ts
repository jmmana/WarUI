import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F01',
  'Basic creatable mode',
  'Type a new herb and press Enter.',
  {
    attributes: [['creatable', true]],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
