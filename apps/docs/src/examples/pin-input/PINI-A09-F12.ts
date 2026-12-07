import { pinInputDemo } from '../../lib/pin-input-demo.js';
import { PIN_INPUT_REFERENCE_STATES } from '@warlockcode/warui';

export default pinInputDemo({
  featureId: 'PINI-A09-F12',
  title: 'Reference states and diagnostics',
  expectedBehavior: 'Every reference state renders.',
  controls: [],
  attributes: () => [['value', '123456']],
  setup: (el, { target, say }) => {
    for (const attributes of Object.values(PIN_INPUT_REFERENCE_STATES)) {
      const copy = target.ownerDocument.createElement('war-pin-input');
      for (const [name, value] of Object.entries(attributes))
        copy.setAttribute(name, value);
      target.append(copy);
    }
    setTimeout(() => say(JSON.stringify(el.diagnostics())), 100);
  },
});
