import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F22',
  'Reset and form reset',
  'The native reset button restores the default value.',
  {
    attributes: [['default-value', 'apple']],
    form: true,
    state: (e) => `value: ${JSON.stringify(e.value)}`,
  },
);
