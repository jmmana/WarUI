import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A06-F10',
  title: 'Slots',
  expectedBehavior: 'Custom title and hint are shown around the boxes.',
  controls: [],
  attributes: () => [['length', '4']],
  setup: (el, { target }) => {
    for (const [slot, text] of [
      ['label', 'Enter your code'],
      ['hint', 'Sent by SMS'],
      ['empty', 'Nothing typed yet'],
    ]) {
      const node = target.ownerDocument.createElement('div');
      node.slot = slot as string;
      node.textContent = text as string;
      el.append(node);
    }
  },
});
