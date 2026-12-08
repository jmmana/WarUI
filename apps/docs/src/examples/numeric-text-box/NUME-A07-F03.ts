import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A07-F03',
  'Focus management',
  'focus() moves focus to the native field.',
  {
    fields: [[['label', 'Amount']]],
    actions: [['focus()', (f) => f[0]!.focus()]],
    readout: (f) => `focused: ${f[0]!.matches(':focus-within')}`,
  },
);
