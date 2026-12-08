import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F13',
  'Clearable selection',
  'The clear button empties the value.',
  {
    attributes: [
      ['clearable', true],
      ['default-value', 'apple'],
    ],
    events: ['war-change'],
    state: (e) => `value: ${JSON.stringify(e.value)}`,
  },
);
