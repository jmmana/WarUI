import { pinInputDemo } from '../../lib/pin-input-demo.js';
import { loadPinInput } from '@warlockcode/warui';

export default pinInputDemo({
  featureId: 'PINI-A08-F11',
  title: 'Lazy loading',
  expectedBehavior: 'The component loads on demand.',
  controls: [],
  attributes: () => [['length', '4']],
  setup: (el, { say, button }) => {
    button('Load', async () => say((await loadPinInput()).name));
  },
});
