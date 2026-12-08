import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A04-F02',
  'Validation rules and messages',
  'Custom rules run on a complete value and their message appears on leaving the field, not while typing.',
  {
    fields: [[['mask', '9999']]],
    props: () => ({
      validators: [
        (v: string) => (Number(v) % 2 ? 'Enter an even number' : ''),
      ],
    }),
    readout: ([f]) => f!.errors.join() || f!.completion,
    check: { type: '1235', expect: 'Enter an even number' },
  },
);
