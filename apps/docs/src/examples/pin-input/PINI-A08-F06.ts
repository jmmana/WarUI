import { pinInputDemo } from '../../lib/pin-input-demo.js';
import { bindPinInput, type WarPinInput } from '@warlockcode/warui';

export default pinInputDemo({
  featureId: 'PINI-A08-F06',
  title: 'Forms and state libraries',
  expectedBehavior: 'Dirty and touched are reported; reset works.',
  controls: [],
  attributes: () => [['length', '4']],
  setup: (el, { say, button }) => {
    const control = bindPinInput(el as unknown as WarPinInput);
    button('State', () =>
      say(`dirty: ${control.dirty}, touched: ${control.touched}`),
    );
    button('Reset', () => control.reset());
  },
});
