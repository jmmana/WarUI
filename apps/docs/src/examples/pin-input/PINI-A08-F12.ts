import { pinInputDemo } from '../../lib/pin-input-demo.js';
import { pastePinInputCode, type WarPinInput } from '@warlockcode/warui';

export default pinInputDemo({
  featureId: 'PINI-A08-F12',
  title: 'Testing utilities',
  expectedBehavior: 'Helpers paste a code like a user.',
  controls: [],
  attributes: () => [['length', '4']],
  setup: (el, { say, button }) => {
    button('Paste 1234', async () => {
      await pastePinInputCode(el as unknown as WarPinInput, '1234');
      say(`value: ${el.value}`);
    });
  },
});
