import { choice, pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A05-F10',
  title: 'Reduced motion',
  expectedBehavior: 'Shake stops when motion is reduced.',
  controls: [choice('motion', 'Motion', 'auto', ['auto', 'reduce', 'full'])],
  attributes: (v) => [
    ['motion', String(v.motion)],
    ['error-behavior', 'shake'],
  ],
  setup: (el, { button }) => {
    button('Fail', () => {
      el.state = 'idle';
      setTimeout(() => (el.state = 'error'));
    });
  },
});
