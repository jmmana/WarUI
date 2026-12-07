import { choice, pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A07-F12',
  title: 'Vertical scripts',
  expectedBehavior: 'The boxes stack in vertical writing modes.',
  controls: [
    choice('mode', 'Writing mode', 'vertical-rl', [
      'horizontal-tb',
      'vertical-rl',
      'vertical-lr',
    ]),
  ],
  attributes: (v) => [
    ['writing-mode', String(v.mode)],
    ['value', '123'],
  ],
});
