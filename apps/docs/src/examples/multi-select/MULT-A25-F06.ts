import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msHarness } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A25-F06',
  'Published Test Harness Helpers',
  'The harness types, presses keys and picks options like a user would.',
  [],
  {
    actions: [
      [
        'Type and pick',
        (f) =>
          (async () => {
            const h = msHarness(f);
            f.show();
            await h.type('ca');
            const labels = h.optionLabels();
            await h.pick('Canada');
            return { labels, chips: h.chipLabels() };
          })(),
      ],
    ],
  },
);
