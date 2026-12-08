import { maskedDemo, root } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A07-F07',
  'Pointer-free alternatives',
  'Everything a pointer does (clear, reveal, copy) is also a labelled button reachable by Tab.',
  {
    fields: [
      [
        ['mask', '999'],
        ['clearable', true],
        ['secret', true],
        ['copyable', true],
        ['default-value', '123'],
      ],
    ],
    readout: ([f]) =>
      [...root(f!).querySelectorAll('button')]
        .map((b) => b.getAttribute('aria-label'))
        .join(', '),
    check: { expect: 'Clear' },
  },
);
