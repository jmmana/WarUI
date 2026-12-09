import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A15-F12',
  'Form reset',
  'Reset restores the default and hides errors.',
  {
    attributes: [
      ['required', true],
      ['default-value', 'apple'],
      ['clearable', true],
    ],
    form: true,
  },
);
