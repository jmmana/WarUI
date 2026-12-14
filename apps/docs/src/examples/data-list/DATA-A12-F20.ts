import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

type Row = { id: number; name: string; group: string; qty: number };
const rows = (count = 12): Row[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
    qty: (i * 7) % 23,
  }));
void rows;

export default datalistExample({
  id: 'DATA-A12-F20',
  title: 'Published benchmarks and regression dashboard',
  expected:
    'Profiling marks are recorded for each render so a dashboard can chart them.',
  controls: [check('profile', 'Record marks', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(2000);
    list.profile = !!values.profile;
    button('Re-render', () => {
      list.items = [...(list.items as Row[])];
    });
    button('Read marks', () =>
      log(
        JSON.stringify(
          performance
            .getEntriesByName('war-data-list:reconcile')
            .slice(-3)
            .map((entry) => Math.round(entry.duration * 100) / 100),
        ),
      ),
    );
  },
});
