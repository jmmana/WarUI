import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F20',
  'Disabled selected value',
  'A disabled option can still be the shown value, but cannot be chosen again.',
  {
    props: { value: 'banana' },
    state: (e) => `value: ${JSON.stringify(e.value)}`,
  },
);
