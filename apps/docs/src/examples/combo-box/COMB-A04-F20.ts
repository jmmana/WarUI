import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { permissions } from '../../lib/combo-data.js';
import { choice } from '../../lib/element-example.js';
import { livePanel } from '../../lib/combo-panels.js';

export default warComboBoxExample(
  'COMB-A04-F20',
  'Tree Checkboxes with Cascading Tri-State Selection',
  'Checking a parent checks its enabled descendants and parents show a mixed state. valueMode decides whether leaves, parents or both are reported.',
  [
    ['popup-type', 'tree'],
    ['multiple', true],
    ['checkboxes', true],
    ['text-field', 'name'],
    ['value-field', 'name'],
  ],
  {
    options: permissions,
    controls: [
      choice('cascade', 'Cascade', 'both', ['none', 'down', 'both']),
      choice('mode', 'Value mode', 'leaves', ['leaves', 'parents', 'all']),
    ],
    setup: (box, values) => {
      box.cascade = String(values.cascade) as typeof box.cascade;
      box.valueMode = String(values.mode) as typeof box.valueMode;
      box.expandAll();
    },
    panel: (doc, box) =>
      livePanel(doc, box, ['war-change'], (b) => ({ value: b.treeValues })),
  },
);
