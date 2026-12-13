import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { livePanel } from '../../lib/combo-panels.js';
import { check } from '../../lib/element-example.js';
import { groupCollapse, recentSelections } from '@warlockcode/warui';

export default warComboBoxExample(
  'COMB-A12-F18',
  'Plugin API',
  'A plugin bundles middleware, setup and teardown. recentSelections adds a Recent group after the first choice and groupCollapse lets groups fold.',
  [],
  {
    options: ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'],
    controls: [
      check('recent', 'recentSelections', true),
      check('collapse', 'groupCollapse', true),
    ],
    setup: (box, values) => {
      box.plugins = [
        ...(values.recent === false ? [] : [recentSelections({ max: 3 })]),
        ...(values.collapse === false ? [] : [groupCollapse()]),
      ];
    },
    panel: (doc, box) =>
      livePanel(doc, box, ['war-change'], (b) => b.inspect().plugins),
  },
);
