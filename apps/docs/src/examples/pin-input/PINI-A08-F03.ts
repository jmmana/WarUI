import { pinInputDemo } from '../../lib/pin-input-demo.js';
import { bindPinInput, type WarPinInput } from '@warlockcode/warui';

export default pinInputDemo({
  featureId: 'PINI-A08-F03',
  title: 'Angular integration',
  expectedBehavior: 'The value flows in and out.',
  controls: [],
  attributes: () => [['length', '4']],
  setup: (el, { say }) => {
    bindPinInput(el as unknown as WarPinInput, {
      onChange: (value) => say(`valueChange: ${value}`),
    });
  },
});
