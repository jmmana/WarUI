import { choice, pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A06-F04',
  title: 'Density and size',
  expectedBehavior: 'Density and size change independently.',
  controls: [
    choice('density', 'Density', 'compact', [
      'compact',
      'comfortable',
      'spacious',
    ]),
    choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
  ],
  attributes: (v) => [
    ['density', String(v.density)],
    ['size', String(v.size)],
    ['value', '123456'],
  ],
});
