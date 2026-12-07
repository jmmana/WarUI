import { pinInputDemo } from '../../lib/pin-input-demo.js';
import { exportPinInputTokens } from '@warlockcode/warui';

export default pinInputDemo({
  featureId: 'PINI-A06-F12',
  title: 'Token export',
  expectedBehavior: 'Current tokens are exported as text.',
  controls: [],
  attributes: () => [['value', '123456']],
  setup: (el, { say, button }) => {
    button('Export', () => say(exportPinInputTokens(el)));
  },
});
