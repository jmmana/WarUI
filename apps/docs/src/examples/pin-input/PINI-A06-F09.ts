import { choice, pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A06-F09',
  title: 'Typography',
  expectedBehavior: 'Digits are tabular and scale with the setting.',
  controls: [choice('scale', 'Scale', '1.4', ['1', '1.2', '1.4'])],
  attributes: (v) => [
    ['font-scale', String(v.scale)],
    ['value', '123456'],
  ],
});
