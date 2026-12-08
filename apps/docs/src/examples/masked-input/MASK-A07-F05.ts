import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A07-F05',
  'Data as text alternative',
  'The whole state is available as one sentence of text.',
  {
    fields: [[['mask', '999-999']]],
    readout: ([f]) => f!.textAlternative,
    check: { type: '12', expect: 'Data as text alternative: 12, partial' },
  },
);
