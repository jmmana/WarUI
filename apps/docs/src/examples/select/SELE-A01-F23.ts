import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F23',
  'Form serialisation',
  'Object values are submitted as JSON.',
  {
    options: [
      { label: 'Home', value: { id: 1 } },
      { label: 'Work', value: { id: 2 } },
    ],
    form: true,
  },
);
