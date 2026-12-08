import { maskedDemo, part } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A05-F02',
  'Label, helper text and counter',
  'Label, helper text and counter are linked to the input; the label can float.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['helper-text', 'Six digits'],
        ['counter', 'used'],
        ['maxlength', '7'],
        ['label-placement', 'floating'],
      ],
    ],
    readout: ([f]) => `${part(f!, 'helper')} ${part(f!, 'counter')}`,
    check: { expect: /Six digits/ },
  },
);
