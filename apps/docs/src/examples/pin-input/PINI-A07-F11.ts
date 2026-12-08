import { check, pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A07-F11',
  title: 'Pseudo-locale',
  expectedBehavior: 'Texts expand so layout problems show.',
  controls: [check('pseudo', 'Pseudo-locale', true)],
  attributes: (v) => [
    ...(v.pseudo ? [['pseudo-locale', true] as const] : []),
    ['state', 'error'],
    ['value', '123456'],
  ],
});
