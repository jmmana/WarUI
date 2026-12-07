import { pinInputDemo } from '../../lib/pin-input-demo.js';
import { bindPinInput, type WarPinInput } from '@warlockcode/warui';

export default pinInputDemo({
  featureId: 'PINI-A08-F02',
  title: 'React integration',
  expectedBehavior: 'onChange receives each new code once.',
  controls: [],
  attributes: () => [['length', '4']],
  setup: (el, { say }) => {
    bindPinInput(el as unknown as WarPinInput, {
      onChange: (value) => say(`React onChange: ${value}`),
    });
  },
});
