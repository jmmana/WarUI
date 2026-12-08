import { maskedDemo, part } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A01-F05',
  'Placeholder character and lazy mode',
  'Ghost text shows the rest of the pattern with the chosen fill character; the other field reveals the pattern only as you type.',
  {
    fields: [
      [
        ['label', 'Always shown'],
        ['mask', '99/99/9999'],
        ['ghost', true],
        ['placeholder-char', '#'],
      ],
      [
        ['label', 'Lazy'],
        ['mask', '99/99/9999'],
      ],
    ],
    readout: ([f]) => `remaining=${part(f!, 'placeholder')}`,
    check: { type: '31', expect: 'remaining=31/##/####' },
  },
);
