import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { buildVisualMatrix, diffRatio } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A14-F14',
  title: 'Visual regression baselines',
  expected:
    'The matrix lists every combination and the diff threshold decides pass or fail.',
  controls: [choice('threshold', 'Threshold', '0.01', ['0', '0.01', '0.1'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(12);
    const matrix = buildVisualMatrix({
      themes: ['light', 'dark'],
      density: ['compact', 'comfortable'],
      dir: ['ltr', 'rtl'],
      states: ['default', 'focus', 'selected', 'empty'],
      threshold: Number(values.threshold),
    });
    log(`${matrix.length} baselines`);
    button('Diff 1 of 100 pixels', () =>
      log(
        JSON.stringify(
          diffRatio(
            Array(100).fill(0),
            [1, ...Array(99).fill(0)],
            Number(values.threshold),
          ),
        ),
      ),
    );
  },
});
