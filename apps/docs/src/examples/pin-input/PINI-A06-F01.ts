import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A06-F01',
  title: 'Design tokens',
  expectedBehavior: 'Changing a token restyles the boxes.',
  controls: [],
  attributes: () => [['value', '123456']],
  setup: (el, { button }) => {
    button('Round boxes', () =>
      el.style.setProperty('--war-pin-input-radius', '50%'),
    );
    button('Reset', () => el.style.removeProperty('--war-pin-input-radius'));
  },
});
