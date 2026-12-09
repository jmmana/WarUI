import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A12-F07',
  'Named Slots Catalog',
  'header, footer and empty are named slots, alongside prefix and suffix.',
  [],
  {
    setup: (box) => {
      for (const slot of ['header', 'footer', 'empty', 'prefix']) {
        const node = box.ownerDocument.createElement('span');
        node.slot = slot;
        node.textContent = slot === 'prefix' ? '🔎' : `[${slot} slot]`;
        box.append(node);
      }
    },
  },
);
