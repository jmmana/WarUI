import { choice, pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A06-F08',
  title: 'Group palettes',
  expectedBehavior: 'Each group takes a palette colour.',
  controls: [
    choice('palette', 'Palette', 'categorical', [
      'default',
      'sequential',
      'diverging',
      'categorical',
    ]),
  ],
  attributes: (v) => [
    ['palette', String(v.palette)],
    ['groups', '3-3'],
    ['value', '123456'],
  ],
});
