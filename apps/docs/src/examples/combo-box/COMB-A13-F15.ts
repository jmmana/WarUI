import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A13-F15',
  'Shadow DOM Compatibility and Overlay Container Targeting',
  'The field works inside another shadow root, including its list.',
  [],
  {
    setup: (box) => {
      const host = box.ownerDocument.createElement('div');
      queueMicrotask(() => {
        box.before(host);
        host.attachShadow({ mode: 'open' }).append(box);
      });
    },
  },
);
