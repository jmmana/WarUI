import { maskedDemo, part } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A08-F10',
  'Custom hint and empty slots',
  'slot="tooltip" replaces the format hint; slot="empty" shows while blank.',
  {
    fields: [
      [
        ['mask', '99-99'],
        ['describe', true],
      ],
    ],
    setup: ([field]) => {
      for (const [slot, text] of [
        ['tooltip', 'Find the code on the back of your card.'],
        ['empty', 'No code yet.'],
      ] as const) {
        const node = field!.ownerDocument.createElement('span');
        node.slot = slot;
        node.textContent = text;
        field!.append(node);
      }
    },
    readout: ([f]) =>
      `${f!.value ? 'filled' : 'empty'}; default hint: ${part(f!, 'format-hint') ? 'kept as fallback' : 'none'}`,
    check: { type: '1', expect: 'filled' },
  },
);
