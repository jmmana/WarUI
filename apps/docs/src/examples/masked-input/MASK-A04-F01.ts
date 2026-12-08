import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A04-F01',
  'Completeness and required state',
  'The field reports empty, partial or complete, and a partial value blocks submission.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['required', true],
        ['name', 'code'],
      ],
    ],
    form: true,
    readout: ([f]) => `${f!.completion} valid=${f!.validity.valid}`,
    check: { type: '123', expect: 'partial valid=false' },
  },
);
