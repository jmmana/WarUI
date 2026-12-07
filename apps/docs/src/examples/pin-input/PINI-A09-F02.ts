import { pinInputDemo } from '../../lib/pin-input-demo.js';
import { pastePinInputCode, type WarPinInput } from '@warlockcode/warui';

export default pinInputDemo({
  featureId: 'PINI-A09-F02',
  title: 'Large input',
  expectedBehavior: 'A huge paste is cut to a safe size.',
  controls: [],
  attributes: () => [['keyboard-alternatives', true]],
  setup: (el, { say, button }) => {
    button('Paste 100000 digits', async () => {
      await pastePinInputCode(el as unknown as WarPinInput, '1'.repeat(100000));
      say(`value: ${el.value}`);
    });
  },
});
