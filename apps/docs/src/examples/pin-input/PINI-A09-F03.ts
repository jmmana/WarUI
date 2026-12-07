import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A09-F03',
  title: 'Incremental updates and pause',
  expectedBehavior: 'Pausing freezes the countdown.',
  controls: [],
  attributes: () => [['resend-in', '60']],
  setup: (el, { button }) => {
    button('Pause or resume', () => (el.paused = !el.paused));
  },
});
