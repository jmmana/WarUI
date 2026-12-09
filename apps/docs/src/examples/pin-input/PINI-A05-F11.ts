import { check, pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A05-F11',
  title: 'Touch and magnification',
  expectedBehavior: 'Targets grow to the minimum touch size.',
  controls: [check('touch', 'Large targets', true)],
  attributes: (v) => [
    ...(v.touch ? [['touch-targets', true] as const] : []),
    ['keyboard-alternatives', true],
  ],
});
