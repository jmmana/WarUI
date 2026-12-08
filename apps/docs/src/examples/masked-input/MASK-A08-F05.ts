import { maskedDemo, root } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A08-F05',
  'Exposed parts',
  'Input, placeholder, prefix, suffix and message are parts a page can style.',
  {
    fields: [
      [
        ['mask', '999'],
        ['ghost', true],
        ['prefix-text', '#'],
        ['suffix-text', 'kg'],
      ],
    ],
    readout: ([f]) =>
      ['input', 'placeholder', 'prefix-text', 'suffix-text', 'error']
        .filter((n) => root(f!).querySelector(`[part~="${n}"]`))
        .join(' '),
    check: { expect: /input.*placeholder/ },
  },
);
