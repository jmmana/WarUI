import { maskedDemo, part } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A06-F10',
  'Observability and debugging',
  'Debug mode shows the mask, the value forms and the last events, with no network calls.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['debug', true],
      ],
    ],
    readout: ([f]) => part(f!, 'debug'),
    check: { type: '12', expect: /"raw": "12"/ },
  },
);
