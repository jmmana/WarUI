import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A08-F01',
  'Design tokens',
  'Named tokens restyle colour, radius and font from any ancestor without extra specificity.',
  {
    fields: [[['mask', '999']]],
    wrapper: [
      [
        'style',
        '--war-textbox-radius: 12px; --war-textbox-accent: #0f766e; --war-textbox-bg: #f0fdfa; --war-textbox-fg: #134e4a',
      ],
    ],
    readout: ([f]) =>
      getComputedStyle(f!.parentElement!)
        .getPropertyValue('--war-textbox-radius')
        .trim(),
    check: { expect: '12px' },
  },
);
