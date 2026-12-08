import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F06',
  'Primitive values keep their type',
  'The options 1 and "1" are different values; the readout shows which one you picked.',
  {
    options: [1, '1', 2, '2'],
    state: (e) => `value: ${JSON.stringify(e.value)}`,
  },
);
