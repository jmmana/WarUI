import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F09',
  'Whole option as value',
  'Without a value field the option object itself is the value.',
  {
    options: [
      { label: 'Home', zip: '110111' },
      { label: 'Work', zip: '050021' },
    ],
    state: (e) => `value: ${JSON.stringify(e.value)}`,
  },
);
