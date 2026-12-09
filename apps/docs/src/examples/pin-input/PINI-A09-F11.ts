import { pinInputDemo } from '../../lib/pin-input-demo.js';
import { createPinInputFakeClock } from '@warlockcode/warui';

export default pinInputDemo({
  featureId: 'PINI-A09-F11',
  title: 'Fake time',
  expectedBehavior: 'Time only moves when advanced.',
  controls: [],
  attributes: () => [['length', '4']],
  setup: (el, { button }) => {
    const clock = createPinInputFakeClock();
    el.clock = clock;
    el.expiresIn = 30;
    button('Advance 10 seconds', () => clock.advance(10));
  },
});
