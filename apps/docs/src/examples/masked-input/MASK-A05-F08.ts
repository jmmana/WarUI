import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A05-F08',
  'Focus ring and caret styling',
  'Focus ring, caret and selection colours are set through tokens and stay visible in forced colours.',
  {
    fields: [
      [
        ['mask', '999-999'],
        [
          'style',
          '--war-textbox-focus-ring-color: #b91c1c; --war-masked-input-caret-color: #b91c1c',
        ],
      ],
    ],
    readout: ([f]) =>
      f!.style.getPropertyValue('--war-masked-input-caret-color'),
    check: { expect: '#b91c1c' },
  },
);
