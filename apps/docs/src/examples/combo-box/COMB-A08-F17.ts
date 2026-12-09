import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A08-F17',
  'Prefix and Suffix Adornments',
  'Prefix and suffix slots add adornments around the input.',
  [],
  {
    setup: (box) => {
      for (const [slot, text] of [
        ['prefix', '🌍'],
        ['suffix', 'ISO'],
      ] as const) {
        const node = box.ownerDocument.createElement('span');
        node.slot = slot;
        node.textContent = text;
        box.append(node);
      }
    },
  },
);
