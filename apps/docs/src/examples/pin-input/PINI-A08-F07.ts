import { pinInputDemo } from '../../lib/pin-input-demo.js';
import { renderPinInputToString } from '@warlockcode/warui';

export default pinInputDemo({
  featureId: 'PINI-A08-F07',
  title: 'Server-side rendering',
  expectedBehavior: 'The server markup is shown next to the live element.',
  controls: [],
  attributes: () => [['length', '4']],
  setup: (el, { say }) => {
    say(renderPinInputToString({ length: 4 }));
  },
});
