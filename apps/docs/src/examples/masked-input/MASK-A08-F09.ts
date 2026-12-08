import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A08-F09',
  'Typography and number styling',
  'Fonts, sizes and tabular figures are set by tokens for label and value.',
  {
    fields: [
      [
        ['preset', 'number'],
        ['tabular-nums', true],
        [
          'style',
          '--war-textbox-value-font-family: ui-monospace, monospace; --war-textbox-label-font-weight: 700',
        ],
      ],
    ],
    readout: ([f]) =>
      f!.style.getPropertyValue('--war-textbox-label-font-weight'),
    check: { expect: '700' },
  },
);
