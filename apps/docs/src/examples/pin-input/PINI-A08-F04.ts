import { pinInputDemo } from '../../lib/pin-input-demo.js';
import { bindPinInput, type WarPinInput } from '@warlockcode/warui';

export default pinInputDemo({
  featureId: 'PINI-A08-F04',
  title: 'Vue integration',
  expectedBehavior: 'v-model stays in sync without loops.',
  controls: [],
  attributes: () => [['length', '4']],
  setup: (el, { say }) => {
    bindPinInput(el as unknown as WarPinInput, {
      onChange: (value) => say(`update:modelValue: ${value}`),
    });
  },
});
