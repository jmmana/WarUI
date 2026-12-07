import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A05-F03',
  title: 'Focus management',
  expectedBehavior: 'Focus lands on the first empty box.',
  controls: [],
  attributes: () => [
    ['label', 'Verification code'],
    ['value', '12'],
  ],
  setup: (el, { button }) => {
    button('Focus', () => el.focus());
  },
});
