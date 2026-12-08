import { pinInputDemo } from '../../lib/pin-input-demo.js';
import { bindPinInput, type WarPinInput } from '@warlockcode/warui';

export default pinInputDemo({
  featureId: 'PINI-A08-F05',
  title: 'Blazor integration',
  expectedBehavior: 'Bound values update both ways.',
  controls: [],
  attributes: () => [['length', '4']],
  setup: (el, { say }) => {
    bindPinInput(el as unknown as WarPinInput, {
      onChange: (value) => say(`ValueChanged: ${value}`),
    });
  },
});
