import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { skus } from '../../lib/combo-data.js';
import { check } from '../../lib/element-example.js';

export default warComboBoxExample(
  'COMB-A11-F03',
  'Variable-Height Virtualization with Dynamic Measurement',
  'Rows keep their natural height: each one is measured after it renders, cached by key, and the offsets are corrected.',
  [
    ['virtual-scroll', true],
    ['auto-item-height', true],
    ['estimated-item-height', '48'],
    ['text-field', 'name'],
  ],
  {
    options: skus(50_000, 50_000),
    controls: [check('bio', 'Show bio', true)],
    setup: (box, values) => {
      box.itemTemplate = (item) => {
        const sku = item as { name: string; bio: string };
        return values.bio === false ? sku.name : `${sku.name}: ${sku.bio}`;
      };
    },
    actions: [
      [
        'Measured rows',
        (box) => ({ measured: box.measuredRows, rendered: box.renderedRows }),
      ],
    ],
  },
);
