import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F15',
  'Configurable cleared value',
  'Clearing sets an empty string instead of null.',
  {
    attributes: [
      ['clearable', true],
      ['default-value', 'apple'],
    ],
    props: { clearValue: '' },
    state: (e) => `value: ${JSON.stringify(e.value)}`,
  },
);
