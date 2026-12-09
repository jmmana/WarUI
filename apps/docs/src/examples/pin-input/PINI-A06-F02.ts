import { choice, pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A06-F02',
  title: 'Light, dark and auto themes',
  expectedBehavior: 'The boxes follow the chosen theme.',
  controls: [choice('theme', 'Theme', 'dark', ['light', 'dark', 'auto'])],
  attributes: (v) => [
    ['theme', String(v.theme)],
    ['value', '123456'],
  ],
});
