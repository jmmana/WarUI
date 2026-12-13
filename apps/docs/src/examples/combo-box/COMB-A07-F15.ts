import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { world } from '../../lib/combo-data.js';
import { check } from '../../lib/element-example.js';

export default warComboBoxExample(
  'COMB-A07-F15',
  'Tree Popup Variant (role=tree)',
  'A popup with aria-haspopup=tree and treeitems that carry aria-level, aria-setsize and aria-posinset. Right and Left expand, collapse or move; * expands the siblings.',
  [
    ['popup-type', 'tree'],
    ['text-field', 'name'],
    ['value-field', 'name'],
  ],
  {
    options: world,
    controls: [check('leaves', 'Only leaves selectable', true)],
    setup: (box, values) => {
      box.selectableNodes = values.leaves === false ? 'all' : 'leaf';
      box.loadChildren = () => Promise.resolve([{ name: 'Australia' }]);
    },
    actions: [
      ['Expand all', (box) => box.expandAll()],
      ['Collapse all', (box) => box.collapseAll()],
    ],
  },
);
