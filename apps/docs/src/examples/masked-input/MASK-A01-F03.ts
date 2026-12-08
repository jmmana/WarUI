import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A01-F03',
  'Optional and repeating parts',
  'The extension in brackets and the repeated digits only appear when they are typed.',
  {
    fields: [[['mask', '999-9999[ x9{1,4}]']]],
    readout: state,
    check: { type: '555123489', expect: 'value=555-1234 x89' },
  },
);
