import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { world } from '../../lib/combo-data.js';
import { check } from '../../lib/element-example.js';

export default warComboBoxExample(
  'COMB-A04-F19',
  'Hierarchical Tree Options',
  'Options form a Continent > Country > City tree. Arrow Right expands, Arrow Left collapses or moves to the parent, and filtering keeps the ancestors of matches.',
  [
    ['popup-type', 'tree'],
    ['text-field', 'name'],
    ['value-field', 'name'],
    ['indent-size', '20'],
  ],
  {
    options: world,
    controls: [
      check('all', 'Parents are selectable', false),
      check('onFilter', 'Expand on filter', true),
      check('lazy', 'Load Oceania lazily', true),
    ],
    setup: (box, values) => {
      box.selectableNodes = values.all === true ? 'all' : 'leaf';
      box.expandOnFilter = values.onFilter !== false;
      if (values.lazy !== false)
        box.loadChildren = () =>
          Promise.resolve([{ name: 'Australia' }, { name: 'Fiji' }]);
    },
    actions: [
      ['Expand all', (box) => box.expandAll()],
      ['Collapse all', (box) => box.collapseAll()],
      ['Expanded keys', (box) => ({ expanded: box.expandedNodes })],
    ],
  },
);
